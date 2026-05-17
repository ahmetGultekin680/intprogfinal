'use strict';

const amqplib = require('amqplib');
const mysql   = require('mysql2/promise');
const bcrypt  = require('bcryptjs');
const winston = require('winston');

// ─── Logger ──────────────────────────────────────────────────
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({ filename: 'consumer.log' })
  ]
});

// ─── Config ───────────────────────────────────────────────────
const RABBIT_URL = process.env.RABBITMQ_URL || 'amqp://admin:admin123@rabbitmq:5672';
const DB_CONFIG  = {
  host:     process.env.MYSQL_HOST     || 'mysql',
  port:     parseInt(process.env.MYSQL_PORT || '3306'),
  user:     process.env.MYSQL_USER     || 'school_user',
  password: process.env.MYSQL_PASSWORD || 'school_pass',
  database: process.env.MYSQL_DATABASE || 'school_db',
  waitForConnections: true,
  connectionLimit: 10,
  charset: 'utf8mb4'
};

let pool;
let channel;

// ─── DB Pool ──────────────────────────────────────────────────
async function getPool() {
  if (!pool) pool = mysql.createPool(DB_CONFIG);
  return pool;
}

// ─── RPC Reply ────────────────────────────────────────────────
function reply(ch, msg, payload) {
  if (!msg.properties.replyTo) return;
  ch.sendToQueue(
    msg.properties.replyTo,
    Buffer.from(JSON.stringify(payload)),
    { correlationId: msg.properties.correlationId }
  );
  ch.ack(msg);
}

// ─── CRUD Handlers ────────────────────────────────────────────
async function handleCrud(ch, msg) {
  const db   = await getPool();
  const body = JSON.parse(msg.content.toString());
  const { action, entity, data, id, requesterId, ip } = body;

  logger.info('CRUD received', { action, entity, id, requesterId });

  let result;
  try {
    switch (`${action}:${entity}`) {

      // ── USERS ─────────────────────────────────────────────
      case 'CREATE:users': {
        const hash = data.password ? await bcrypt.hash(data.password, 10) : undefined;
        const val  = { ...data, password: hash, active: true };
        const [r]  = await db.execute(
          'CALL sp_create_user(?, ?)',
          [data.role, JSON.stringify(val)]
        );
        result = { success: true, data: { new_id: r[0][0].new_id } };
        break;
      }
      case 'READ:users': {
        if (id) {
          const [rows] = await db.execute('SELECT * FROM users WHERE id=?', [id]);
          result = { success: true, data: rows[0] || null };
        } else {
          const role   = data?.role;
          const [rows] = role
            ? await db.execute('SELECT id,role,date,value FROM users WHERE role=? ORDER BY id DESC', [role])
            : await db.execute('SELECT id,role,date,value FROM users ORDER BY id DESC');
          result = { success: true, data: rows };
        }
        break;
      }
      case 'UPDATE:users': {
        await db.execute('CALL sp_update_user(?, ?)', [id, JSON.stringify(data)]);
        result = { success: true };
        break;
      }
      case 'DELETE:users': {
        await db.execute('CALL sp_delete_user(?)', [id]);
        result = { success: true };
        break;
      }

      // ── ASSIGNMENTS ───────────────────────────────────────
      case 'CREATE:assignments': {
        const [r] = await db.execute(
          'INSERT INTO assignments (date,value) VALUES (NOW(),?)',
          [JSON.stringify(data)]
        );
        result = { success: true, data: { new_id: r.insertId } };
        break;
      }
      case 'READ:assignments': {
        if (id) {
          const [rows] = await db.execute('SELECT * FROM assignments WHERE id=?', [id]);
          result = { success: true, data: rows[0] || null };
        } else {
          const [rows] = await db.execute('SELECT * FROM assignments ORDER BY date DESC');
          result = { success: true, data: rows };
        }
        break;
      }
      case 'UPDATE:assignments': {
        await db.execute(
          'UPDATE assignments SET value=JSON_MERGE_PATCH(value,?), date=NOW() WHERE id=?',
          [JSON.stringify(data), id]
        );
        result = { success: true };
        break;
      }
      case 'DELETE:assignments': {
        await db.execute('DELETE FROM assignments WHERE id=?', [id]);
        result = { success: true };
        break;
      }

      // ── GRADES ────────────────────────────────────────────
      case 'CREATE:grades': {
        const [r] = await db.execute(
          'INSERT INTO grades (date,value) VALUES (NOW(),?)',
          [JSON.stringify(data)]
        );
        result = { success: true, data: { new_id: r.insertId } };
        break;
      }
      case 'READ:grades': {
        const [rows] = await db.execute('SELECT * FROM grades ORDER BY date DESC');
        result = { success: true, data: rows };
        break;
      }
      case 'UPDATE:grades': {
        await db.execute(
          'UPDATE grades SET value=JSON_MERGE_PATCH(value,?), date=NOW() WHERE id=?',
          [JSON.stringify(data), id]
        );
        result = { success: true };
        break;
      }
      case 'DELETE:grades': {
        await db.execute('DELETE FROM grades WHERE id=?', [id]);
        result = { success: true };
        break;
      }

      // ── ATTENDANCE ────────────────────────────────────────
      case 'CREATE:attendance': {
        const [r] = await db.execute(
          'INSERT INTO attendance (date,value) VALUES (NOW(),?)',
          [JSON.stringify(data)]
        );
        result = { success: true, data: { new_id: r.insertId } };
        break;
      }
      case 'READ:attendance': {
        const [rows] = await db.execute('SELECT * FROM attendance ORDER BY date DESC');
        result = { success: true, data: rows };
        break;
      }

      // ── ANNOUNCEMENTS ─────────────────────────────────────
      case 'CREATE:announcements': {
        const [r] = await db.execute(
          'INSERT INTO announcements (date,value) VALUES (NOW(),?)',
          [JSON.stringify(data)]
        );
        result = { success: true, data: { new_id: r.insertId } };
        break;
      }
      case 'READ:announcements': {
        const [rows] = await db.execute('SELECT * FROM announcements ORDER BY date DESC');
        result = { success: true, data: rows };
        break;
      }
      case 'UPDATE:announcements': {
        await db.execute(
          'UPDATE announcements SET value=JSON_MERGE_PATCH(value,?), date=NOW() WHERE id=?',
          [JSON.stringify(data), id]
        );
        result = { success: true };
        break;
      }
      case 'DELETE:announcements': {
        await db.execute('DELETE FROM announcements WHERE id=?', [id]);
        result = { success: true };
        break;
      }

      // ── FILES ─────────────────────────────────────────────
      case 'CREATE:files': {
        const [r] = await db.execute(
          'INSERT INTO files (date,value) VALUES (NOW(),?)',
          [JSON.stringify(data)]
        );
        result = { success: true, data: { new_id: r.insertId } };
        break;
      }
      case 'READ:files': {
        if (id) {
          const [rows] = await db.execute('SELECT * FROM files WHERE id=?', [id]);
          result = { success: true, data: rows[0] || null };
        } else {
          const [rows] = await db.execute('SELECT * FROM files ORDER BY date DESC');
          result = { success: true, data: rows };
        }
        break;
      }
      case 'UPDATE:files': {
        await db.execute(
          'UPDATE files SET value=JSON_MERGE_PATCH(value,?), date=NOW() WHERE id=?',
          [JSON.stringify(data), id]
        );
        result = { success: true };
        break;
      }
      case 'DELETE:files': {
        await db.execute('DELETE FROM files WHERE id=?', [id]);
        result = { success: true };
        break;
      }

      // ── PERMISSIONS ───────────────────────────────────────
      case 'READ:permissions': {
        const [rows] = await db.execute('SELECT * FROM permissions ORDER BY id DESC');
        result = { success: true, data: rows };
        break;
      }
      case 'UPDATE:permissions': {
        await db.execute(
          'UPDATE permissions SET value=JSON_MERGE_PATCH(value,?), date=NOW() WHERE id=?',
          [JSON.stringify(data), id]
        );
        result = { success: true };
        break;
      }

      // ── SCHEDULES ─────────────────────────────────────────
      case 'READ:schedules': {
        const [rows] = await db.execute('SELECT * FROM schedules ORDER BY date DESC');
        result = { success: true, data: rows };
        break;
      }
      case 'CREATE:schedules': {
        const [r] = await db.execute(
          'INSERT INTO schedules (date,value) VALUES (NOW(),?)',
          [JSON.stringify(data)]
        );
        result = { success: true, data: { new_id: r.insertId } };
        break;
      }

      // ── MESSAGES ──────────────────────────────────────────
      case 'CREATE:messages': {
        const [r] = await db.execute(
          'INSERT INTO messages (date,value) VALUES (NOW(),?)',
          [JSON.stringify(data)]
        );
        result = { success: true, data: { new_id: r.insertId } };
        break;
      }
      case 'READ:messages': {
        const [rows] = await db.execute('SELECT * FROM messages ORDER BY date DESC');
        result = { success: true, data: rows };
        break;
      }

      // ── LOGS ──────────────────────────────────────────────
      case 'READ:logs': {
        const [rows] = await db.execute('SELECT * FROM v_recent_logs LIMIT 200');
        result = { success: true, data: rows };
        break;
      }

      // ── AUTH ──────────────────────────────────────────────
      case 'AUTH:login': {
        const { email, password } = data;
        const [rows] = await db.execute(
          `SELECT * FROM users WHERE JSON_UNQUOTE(JSON_EXTRACT(value,'$.email'))=?`,
          [email]
        );
        if (!rows.length) {
          result = { success: false, error: 'Kullanıcı bulunamadı' };
          break;
        }
        const user     = rows[0];
        const val      = typeof user.value === 'string' ? JSON.parse(user.value) : user.value;
        const isActive = val.active;
        if (!isActive) {
          result = { success: false, error: 'Hesap pasif' };
          break;
        }
        const match = await bcrypt.compare(password, val.password || '');
        if (!match) {
          result = { success: false, error: 'Şifre hatalı' };
          break;
        }
        // Log the login
        await db.execute(
          'CALL sp_log_event(?,?,?,?,?,?)',
          [user.id, 'LOGIN', 'users', user.id, 'success', ip || '0.0.0.0']
        );
        const { password: _p, ...safeVal } = val;
        result = { success: true, data: { id: user.id, role: user.role, ...safeVal } };
        break;
      }

      default:
        result = { success: false, error: `Unknown action: ${action}:${entity}` };
    }

    // Log every successful CRUD
    if (result.success && action !== 'READ' && action !== 'AUTH') {
      await db.execute('CALL sp_log_event(?,?,?,?,?,?)', [
        requesterId || 0,
        action,
        entity,
        id || result.data?.new_id || 0,
        'success',
        ip || '0.0.0.0'
      ]);
    }
  } catch (err) {
    logger.error('CRUD error', { err: err.message, action, entity });
    result = { success: false, error: err.message };
  }

  reply(ch, msg, result);
}

// ─── Main ─────────────────────────────────────────────────────
async function main() {
  logger.info('Consumer-Node starting…');

  // Retry connect
  let conn;
  for (let i = 0; i < 20; i++) {
    try {
      conn = await amqplib.connect(RABBIT_URL);
      break;
    } catch {
      logger.warn(`RabbitMQ not ready, retry ${i+1}/20…`);
      await new Promise(r => setTimeout(r, 3000));
    }
  }

  channel = await conn.createChannel();
  await channel.assertQueue('crud.queue', { durable: true });
  channel.prefetch(1);
  logger.info('Listening on crud.queue');

  channel.consume('crud.queue', msg => handleCrud(channel, msg));
}

main().catch(err => { logger.error(err); process.exit(1); });
