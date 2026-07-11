export interface IngestQueue {
  enqueue(payload: string): Promise<void>;
  pullBatch(maxSize: number, waitForMs: number): Promise<string[]>;
  ackBatch(payloads: string[]): Promise<void>;
  requeueBatch(payloads: string[]): Promise<void>;
  recoverProcessingBatch(): Promise<number>;
}
