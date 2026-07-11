import type { CreateIngestData, IngestData } from "../entities/IngestData";

export interface IngestDataRepository {
    save(data: CreateIngestData): Promise<IngestData>;
    saveMany(data: CreateIngestData[]): Promise<IngestData[]>;
    findAll(): Promise<IngestData[]>;
    findById(id: string): Promise<IngestData | null>;
}