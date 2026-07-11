import type { CreateIngestData, IngestData } from "../../domain/entities/IngestData";
import type { IngestDataRepository } from "../../domain/port/IngestDataRepository";
import { PersistenceError } from "../../application/errors/PersistenceError";
import type { Database } from "../database";
import { ingestedData } from "../database/schema/ingested_data";
import { eq } from "drizzle-orm";

export class DrizzleIngestDataRepository implements IngestDataRepository {
    constructor(private readonly db: Database) {}

    async save(data: CreateIngestData): Promise<IngestData> {
        const [created] = await this.db.insert(ingestedData).values(data).returning();
        if (!created) {
            throw new PersistenceError("failed to create ingest data");
        }
        return created;
    }

    async saveMany(data: CreateIngestData[]): Promise<IngestData[]> {
        if (data.length === 0) {
            return [];
        }

        const created = await this.db.insert(ingestedData).values(data).returning();
        if (created.length !== data.length) {
            throw new PersistenceError("failed to create ingest data batch");
        }
        return created;
    }

    async findAll(): Promise<IngestData[]> {
        return await this.db.select().from(ingestedData); 
    }

    async findById(id: string): Promise<IngestData | null> {
        const [data] = await this.db
            .select()
            .from(ingestedData)
            .where(eq(ingestedData.id, id))
            .limit(1);

        return data ?? null;
    }
}