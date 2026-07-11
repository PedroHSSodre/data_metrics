export type IngestLevel = "info" | "warn" | "error" | "critical";

export interface IngestData {
    id: string;
    serviceId: string;
    level: IngestLevel;
    message: string;
    timestamp: Date;
    metadata: Record<string, unknown>;
}

export interface CreateIngestData {
    serviceId: string;
    level: IngestLevel;
    message: string;
    timestamp: Date;
    metadata: Record<string, unknown>;
}