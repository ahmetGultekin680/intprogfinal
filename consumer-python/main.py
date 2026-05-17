import pika
import mysql.connector
import json
import os
import uuid
import logging
import time
import openai
import mammoth
import io

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s %(levelname)s %(message)s'
)
logger = logging.getLogger('consumer-python')

RABBIT_URL  = os.environ.get('RABBITMQ_URL', 'amqp://admin:admin123@rabbitmq:5672/')
OPENAI_KEY  = os.environ.get('OPENAI_API_KEY', '')
DB_CONFIG   = {
    'host':     os.environ.get('MYSQL_HOST',     'mysql'),
    'port':     int(os.environ.get('MYSQL_PORT', '3306')),
    'user':     os.environ.get('MYSQL_USER',     'school_user'),
    'password': os.environ.get('MYSQL_PASSWORD', 'school_pass'),
    'database': os.environ.get('MYSQL_DATABASE', 'school_db'),
}

openai.api_key = OPENAI_KEY

def get_db():
    return mysql.connector.connect(**DB_CONFIG)

def log_event(db, user_id, action, entity, entity_id, result_str, ip='0.0.0.0'):
    cur = db.cursor()
    cur.callproc('sp_log_event', [user_id, action, entity, entity_id, result_str, ip])
    db.commit()
    cur.close()

def update_file_ai_result(db, file_id, ai_result, converted_content=None):
    update = {'ai_result': ai_result}
    if converted_content:
        update['converted_content'] = converted_content
    cur = db.cursor()
    cur.execute(
        "UPDATE files SET value=JSON_MERGE_PATCH(value,%s), date=NOW() WHERE id=%s",
        (json.dumps(update), file_id)
    )
    db.commit()
    cur.close()

def process_txt_prompts(content: str) -> str:
    """Execute LLM prompts found in a .txt file."""
    if not OPENAI_KEY:
        return '[AI_DISABLED: OPENAI_API_KEY not set]'
    lines   = [l.strip() for l in content.splitlines() if l.strip()]
    results = []
    for line in lines:
        if line.startswith('#') or not line:
            continue
        try:
            response = openai.chat.completions.create(
                model='gpt-4o-mini',
                messages=[{'role': 'user', 'content': line}],
                max_tokens=500
            )
            results.append(f'PROMPT: {line}\nANSWER: {response.choices[0].message.content}\n---')
        except Exception as e:
            results.append(f'PROMPT: {line}\nERROR: {str(e)}\n---')
    return '\n'.join(results)

def process_word_to_html(file_path: str) -> str:
    """Convert a Word document to HTML using mammoth."""
    try:
        with open(file_path, 'rb') as f:
            result = mammoth.convert_to_html(f)
            return result.value
    except Exception as e:
        logger.error(f'Word→HTML error: {e}')
        return f'<p>Conversion error: {e}</p>'

def analyze_file(file_id: int, file_path: str, file_type: str, uploader_id: int) -> dict:
    """Route file to appropriate AI processor."""
    db = get_db()
    try:
        ext = file_type.lower()
        logger.info(f'Processing file {file_id} ext={ext}')

        if ext == 'txt':
            with open(file_path, 'r', encoding='utf-8', errors='ignore') as f:
                content = f.read()
            ai_result = process_txt_prompts(content)
            update_file_ai_result(db, file_id, ai_result)
            log_event(db, uploader_id, 'AI_PROCESS_TXT', 'files', file_id, 'success')
            return {'success': True, 'type': 'txt_prompts', 'result': ai_result}

        elif ext in ('doc', 'docx'):
            html = process_word_to_html(file_path)
            # Optionally summarize via AI
            summary = ''
            if OPENAI_KEY:
                try:
                    r = openai.chat.completions.create(
                        model='gpt-4o-mini',
                        messages=[{'role': 'user', 'content': f'Summarize this document:\n{html[:3000]}'}],
                        max_tokens=300
                    )
                    summary = r.choices[0].message.content
                except Exception as e:
                    summary = f'Summary error: {e}'
            ai_result = json.dumps({'summary': summary, 'html': html[:500] + '...'})
            update_file_ai_result(db, file_id, ai_result, html)
            log_event(db, uploader_id, 'AI_PROCESS_WORD', 'files', file_id, 'success')
            return {'success': True, 'type': 'word_to_html', 'html': html, 'summary': summary}

        elif ext in ('jpg', 'jpeg', 'png'):
            ai_result = 'Image uploaded. Vision analysis available with GPT-4V.'
            update_file_ai_result(db, file_id, ai_result)
            log_event(db, uploader_id, 'AI_PROCESS_IMAGE', 'files', file_id, 'success')
            return {'success': True, 'type': 'image', 'result': ai_result}

        elif ext == 'pdf':
            ai_result = 'PDF uploaded. Text extraction with OCR available.'
            update_file_ai_result(db, file_id, ai_result)
            log_event(db, uploader_id, 'AI_PROCESS_PDF', 'files', file_id, 'success')
            return {'success': True, 'type': 'pdf', 'result': ai_result}

        else:
            ai_result = f'File type {ext} processed.'
            update_file_ai_result(db, file_id, ai_result)
            return {'success': True, 'type': 'generic', 'result': ai_result}

    except Exception as e:
        logger.error(f'analyze_file error: {e}')
        log_event(db, uploader_id, 'AI_PROCESS_ERROR', 'files', file_id, 'error')
        return {'success': False, 'error': str(e)}
    finally:
        db.close()

def on_message(ch, method, props, body):
    logger.info('AI job received')
    try:
        payload = json.loads(body)
        result  = analyze_file(
            payload['file_id'],
            payload['file_path'],
            payload['file_type'],
            payload.get('uploader_id', 0)
        )
    except Exception as e:
        logger.error(f'on_message error: {e}')
        result = {'success': False, 'error': str(e)}

    if props.reply_to:
        ch.basic_publish(
            exchange='',
            routing_key=props.reply_to,
            properties=pika.BasicProperties(correlation_id=props.correlation_id),
            body=json.dumps(result).encode()
        )

    ch.basic_ack(delivery_tag=method.delivery_tag)
    logger.info(f'AI job done: {result.get("type", "error")}')

def main():
    logger.info('Consumer-Python starting…')
    params = pika.URLParameters(RABBIT_URL)

    for attempt in range(20):
        try:
            conn = pika.BlockingConnection(params)
            break
        except Exception:
            logger.warning(f'RabbitMQ not ready, retry {attempt+1}/20…')
            time.sleep(3)
    else:
        raise RuntimeError('Cannot connect to RabbitMQ')

    ch = conn.channel()
    ch.queue_declare(queue='ai.queue', durable=True)
    ch.basic_qos(prefetch_count=1)
    ch.basic_consume(queue='ai.queue', on_message_callback=on_message)
    logger.info('Listening on ai.queue')
    ch.start_consuming()

if __name__ == '__main__':
    main()
