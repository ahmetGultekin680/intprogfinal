import amqplib, { Connection, Channel, ConsumeMessage } from 'amqplib'
import { v4 as uuidv4 } from 'uuid'

const RABBIT_URL = process.env.RABBITMQ_URL || 'amqp://admin:admin123@localhost:5672'

let connection: any = null
let channel: any = null

async function getChannel(): Promise<any> {
  if (channel) return channel
  if (!connection) {
    connection = await amqplib.connect(RABBIT_URL) as any
    connection.on('close', () => { connection = null; channel = null })
    connection.on('error', () => { connection = null; channel = null })
  }
  channel = await connection.createChannel()
  return channel
}

/**
 * RPC call over RabbitMQ — sends a message to `queue` and waits for reply.
 */
export async function rpcCall<T = unknown>(
  queue: string,
  payload: Record<string, unknown>,
  timeoutMs = 15000
): Promise<T> {
  const ch        = await getChannel()
  const replyQ    = await ch.assertQueue('', { exclusive: true, autoDelete: true })
  const corrId    = uuidv4()

  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      ch.deleteQueue(replyQ.queue).catch(() => {})
      reject(new Error(`RPC timeout (${queue})`))
    }, timeoutMs)

    ch.consume(
      replyQ.queue,
      (msg: ConsumeMessage | null) => {
        if (msg?.properties.correlationId === corrId) {
          clearTimeout(timer)
          resolve(JSON.parse(msg.content.toString()) as T)
        }
      },
      { noAck: true }
    )

    ch.sendToQueue(
      queue,
      Buffer.from(JSON.stringify(payload)),
      { correlationId: corrId, replyTo: replyQ.queue, persistent: true }
    )
  })
}

/** Convenience wrappers */
export const crud = {
  call: <T = unknown>(payload: Record<string, unknown>) =>
    rpcCall<T>('crud.queue', payload),
}

export const ai = {
  call: <T = unknown>(payload: Record<string, unknown>) =>
    rpcCall<T>('ai.queue', payload, 60000), // longer timeout for AI
}
