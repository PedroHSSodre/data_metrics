import { InvalidInputError } from "../../domain/errors/InvalidInputError";
import type { IngestData } from "../../domain/entities/IngestData";
import type { IngestDataRepository } from "../../domain/port/IngestDataRepository";

export type FindDataByIdInput = {
  id: string;
};

export type FindDataByIdOutput = {
  data: IngestData | null;
};

export class FindDataById {
  constructor(private readonly repository: IngestDataRepository) {}

  async execute(input: FindDataByIdInput): Promise<FindDataByIdOutput> {
    if (!input.id.trim()) {
      throw new InvalidInputError("id must not be empty");
    }

    const data = await this.repository.findById(input.id);
    return { data };
  }
}
