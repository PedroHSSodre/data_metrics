import type { CreateIngestData, IngestLevel } from "../../domain/entities/IngestData";
import { InvalidInputError } from "../../domain/errors/InvalidInputError";
import type { IngestDataRepository } from "../../domain/port/IngestDataRepository";

export type SaveDataInput = {
  serviceId: string;
  level: IngestLevel;
  message: string;
  timestamp: string;
  metadata?: Record<string, unknown>;
};

export type SaveDataOutput = {
  id: string;
};

const ALLOWED_LEVELS = new Set<IngestLevel>(["info", "warn", "error", "critical"]);

export function validateAndNormalizeSaveDataInput(input: SaveDataInput): CreateIngestData {
  if (!input.serviceId.trim()) {
    throw new InvalidInputError("serviceId must not be empty");
  }

  if (!input.message.trim()) {
    throw new InvalidInputError("message must not be empty");
  }

  if (!ALLOWED_LEVELS.has(input.level)) {
    throw new InvalidInputError("level must be one of: info, warn, error, critical");
  }

  const parsedTimestamp = new Date(input.timestamp);
  if (Number.isNaN(parsedTimestamp.getTime())) {
    throw new InvalidInputError("timestamp must be a valid ISO date");
  }

  return {
    serviceId: input.serviceId,
    level: input.level,
    message: input.message,
    timestamp: parsedTimestamp,
    metadata: input.metadata ?? {},
  };
}

export class SaveData {
  constructor(private readonly repository: IngestDataRepository) {}

  async execute(input: SaveDataInput): Promise<SaveDataOutput> {
    const data = validateAndNormalizeSaveDataInput(input);
    const created = await this.repository.save(data);
    return { id: created.id };
  }
}
