import { uuidv7 } from "uuidv7";
import type { IngestQueue } from "../../domain/port/IngestQueue";
import { type SaveDataInput, validateAndNormalizeSaveDataInput } from "./saveData";

export type EnqueueIngestDataInput = SaveDataInput;

export type EnqueueIngestDataOutput = {
  queueId: string;
};

type QueuePayload = Omit<SaveDataInput, "timestamp"> & {
  timestamp: string;
};

export class EnqueueIngestData {
  constructor(private readonly queue: IngestQueue) {}

  async execute(input: EnqueueIngestDataInput): Promise<EnqueueIngestDataOutput> {
    const normalized = validateAndNormalizeSaveDataInput(input);
    const queueId = uuidv7();

    const payload: QueuePayload = {
      serviceId: normalized.serviceId,
      level: normalized.level,
      message: normalized.message,
      timestamp: normalized.timestamp.toISOString(),
      metadata: normalized.metadata,
    };

    await this.queue.enqueue(JSON.stringify(payload));
    return { queueId };
  }
}
