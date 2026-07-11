import fastify, { type FastifyInstance } from "fastify";
import { EnqueueIngestData } from "../../application/usecases/enqueueIngestData";
import { SaveBatchIngestData } from "../../application/usecases/saveBatchIngestData";
import { db } from "../database";
import { IngestController } from "./controllers/IngestController";
import { registerErrorHandler } from "./errorHandler";
import { registerIngestRoutes } from "./routes/ingestRoutes";
import { DrizzleIngestDataRepository } from "../repository/DrizzleIngestDataRepository";
import { RedisIngestQueue } from "../queue/RedisIngestQueue";
import { IngestBatchWorker } from "../queue/IngestBatchWorker";

function readNumberEnv(name: string, fallback: number): number {
  const rawValue = process.env[name];
  if (!rawValue) {
    return fallback;
  }

  const parsed = Number(rawValue);
  if (Number.isNaN(parsed) || parsed <= 0) {
    return fallback;
  }

  return parsed;
}

export function createServer(): FastifyInstance {
  const server = fastify({ logger: true });

  const ingestRepository = new DrizzleIngestDataRepository(db);
  const ingestQueue = new RedisIngestQueue({
    redisUrl: process.env.REDIS_URL ?? "redis://127.0.0.1:6379",
    queueKey: process.env.REDIS_INGEST_QUEUE_KEY ?? "ingest:queue",
  });

  const enqueueIngestData = new EnqueueIngestData(ingestQueue);
  const ingestController = new IngestController(enqueueIngestData);
  const saveBatchIngestData = new SaveBatchIngestData(ingestRepository);
  const batchWorker = new IngestBatchWorker(
    ingestQueue,
    saveBatchIngestData,
    {
      info: (message) => server.log.info(message),
      error: (message, error) => server.log.error({ err: error }, message),
    },
    readNumberEnv("INGEST_BATCH_SIZE", 500),
    readNumberEnv("INGEST_BATCH_INTERVAL_MS", 3000)
  );

  registerErrorHandler(server);
  registerIngestRoutes(server, ingestController);

  server.addHook("onReady", async () => {
    await ingestQueue.connect();
    await batchWorker.start();
    server.log.info("Ingest batch worker started");
  });

  server.addHook("onClose", async () => {
    await batchWorker.stop();
    await ingestQueue.disconnect();
  });

  return server;
}
