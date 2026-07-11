import type { SaveDataInput } from "../../application/usecases/saveData";
import { validateAndNormalizeSaveDataInput } from "../../application/usecases/saveData";
import { SaveBatchIngestData } from "../../application/usecases/saveBatchIngestData";
import type { IngestQueue } from "../../domain/port/IngestQueue";

type WorkerLogger = {
  info: (message: string) => void;
  error: (message: string, error?: unknown) => void;
};

const consoleLogger: WorkerLogger = {
  info: (message) => console.log(message),
  error: (message, error) => console.error(message, error),
};

export class IngestBatchWorker {
  private running = false;
  private loopPromise: Promise<void> | null = null;

  constructor(
    private readonly queue: IngestQueue,
    private readonly saveBatchIngestData: SaveBatchIngestData,
    private readonly logger: WorkerLogger = consoleLogger,
    private readonly batchSize = 500,
    private readonly batchIntervalMs = 3000
  ) {}

  async start(): Promise<void> {
    if (this.running) {
      return;
    }

    this.running = true;
    const recovered = await this.queue.recoverProcessingBatch();
    if (recovered > 0) {
      this.logger.info(`Recovered ${recovered} queued records from processing list`);
    }

    this.loopPromise = this.processLoop();
  }

  async stop(): Promise<void> {
    this.running = false;
    if (this.loopPromise) {
      await this.loopPromise;
      this.loopPromise = null;
    }
  }

  private async processLoop(): Promise<void> {
    while (this.running) {
      let batchPayloads: string[] = [];

      try {
        batchPayloads = await this.queue.pullBatch(this.batchSize, this.batchIntervalMs);
        if (batchPayloads.length === 0) {
          continue;
        }

        const parsedBatch = this.parseBatch(batchPayloads);
        await this.saveBatchIngestData.execute(parsedBatch);
        await this.queue.ackBatch(batchPayloads);
      } catch (error) {
        if (batchPayloads.length > 0) {
          await this.queue.requeueBatch(batchPayloads);
        }
        this.logger.error("Failed to process ingest batch, records were requeued", error);
      }
    }
  }

  private parseBatch(payloads: string[]) {
    return payloads.map((rawPayload) => {
      const payload = JSON.parse(rawPayload) as SaveDataInput;
      return validateAndNormalizeSaveDataInput(payload);
    });
  }
}
