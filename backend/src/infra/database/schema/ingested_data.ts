import { jsonb, pgEnum, pgTable, text, timestamp, varchar } from "drizzle-orm/pg-core";
import { uuidv7 } from "uuidv7";

export const ingestLevelEnum = pgEnum("ingest_level", ["info", "warn", "error", "critical"]);

export const ingestedData = pgTable("ingested_data", {
  id: text("id").primaryKey().$defaultFn(() => uuidv7()),
  serviceId: varchar("service_id", { length: 255 }).notNull(),
  level: ingestLevelEnum("level").notNull(),
  message: varchar("message", { length: 255 }).notNull(),
  timestamp: timestamp("timestamp").notNull(),
  metadata: jsonb("metadata").$type<Record<string, unknown>>().notNull().default({}),
});