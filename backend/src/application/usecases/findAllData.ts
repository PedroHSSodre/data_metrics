import type { IngestData } from "../../domain/entities/IngestData";
import type { IngestDataRepository } from "../../domain/port/IngestDataRepository";

export type FindAllDataInput = Record<string, never>;

export type FindAllDataOutput = {
  data: IngestData[];
};

export class FindAllData {
  constructor(private readonly repository: IngestDataRepository) {}

  async execute(_input: FindAllDataInput = {}): Promise<FindAllDataOutput> {
    const data = await this.repository.findAll();
    return { data };
  }
}
