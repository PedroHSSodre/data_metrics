import { createClient, type RedisClientType } from "redis";
import type { IngestQueue } from "../../domain/port/IngestQueue";

type RedisQueueOptions = {
  redisUrl: string;
  queueKey: string;
  processingKey?: string;
};

export class RedisIngestQueue implements IngestQueue {
  private readonly producerClient: RedisClientType;
  private readonly consumerClient: RedisClientType;
  private readonly queueKey: string;
  private readonly processingKey: string;

  constructor(options: RedisQueueOptions) {
    this.queueKey = options.queueKey;
    this.processingKey = options.processingKey ?? `${options.queueKey}:processing`;
    this.producerClient = createClient({ url: options.redisUrl });
    this.consumerClient = createClient({ url: options.redisUrl });
  }

  async connect(): Promise<void> {
    if (!this.producerClient.isOpen) {
      await this.producerClient.connect();
    }

    if (!this.consumerClient.isOpen) {
      await this.consumerClient.connect();
    }
  }

  async disconnect(): Promise<void> {
    if (this.consumerClient.isOpen) {
      await this.consumerClient.quit();
    }

    if (this.producerClient.isOpen) {
      await this.producerClient.quit();
    }
  }

  async enqueue(payload: string): Promise<void> {
    await this.producerClient.lPush(this.queueKey, payload);
  }

  async pullBatch(maxSize: number, waitForMs: number): Promise<string[]> {
    if (maxSize <= 0) {
      return [];
    }

    const timeoutSeconds = Math.max(1, Math.ceil(waitForMs / 1000));
    const first = await this.consumerClient.brPopLPush(
      this.queueKey,
      this.processingKey,
      timeoutSeconds
    );

    if (first === null) {
      return [];
    }

    const batch: string[] = [first];
    while (batch.length < maxSize) {
      const next = await this.consumerClient.rPopLPush(this.queueKey, this.processingKey);
      if (next === null) {
        break;
      }
      batch.push(next);
    }

    return batch;
  }

  async ackBatch(payloads: string[]): Promise<void> {
    if (payloads.length === 0) {
      return;
    }

    const pipeline = this.consumerClient.multi();
    for (const payload of payloads) {
      pipeline.lRem(this.processingKey, 1, payload);
    }
    await pipeline.exec();
  }

  async requeueBatch(payloads: string[]): Promise<void> {
    if (payloads.length === 0) {
      return;
    }

    // RPUSH com ordem invertida mantém ordem de consumo ao usar RPOP.
    const values = [...payloads].reverse();
    await this.consumerClient.rPush(this.queueKey, values);
    await this.ackBatch(payloads);
  }

  async recoverProcessingBatch(): Promise<number> {
    let moved = 0;
    while (true) {
      const payload = await this.consumerClient.rPopLPush(this.processingKey, this.queueKey);
      if (payload === null) {
        break;
      }
      moved += 1;
    }
    return moved;
  }
}
