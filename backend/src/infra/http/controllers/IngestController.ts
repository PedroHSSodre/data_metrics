import { EnqueueIngestData, type EnqueueIngestDataInput } from "../../../application/usecases/enqueueIngestData";

export type IngestBody = EnqueueIngestDataInput;

export class IngestController {
  constructor(private readonly enqueueIngestData: EnqueueIngestData) {}

  async ingest(body: IngestBody): Promise<{ status: string; queueId: string }> {
    const output = await this.enqueueIngestData.execute(body);

    return { status: "accepted", queueId: output.queueId };
  }
}
