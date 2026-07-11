import type { CreateIngestData } from "../../domain/entities/IngestData";
import type { IngestDataRepository } from "../../domain/port/IngestDataRepository";

export class SaveBatchIngestData {
  constructor(private readonly repository: IngestDataRepository) {}

  async execute(data: CreateIngestData[]): Promise<void> {
    if (data.length === 0) {
      return;
    }

    await this.repository.saveMany(data);
  }
}
