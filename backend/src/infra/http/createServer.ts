import fastify, { type FastifyInstance } from "fastify";
import { SaveData } from "../../application/usecases/saveData";
import { db } from "../database";
import { IngestController } from "./controllers/IngestController";
import { registerErrorHandler } from "./errorHandler";
import { registerIngestRoutes } from "./routes/ingestRoutes";
import { DrizzleIngestDataRepository } from "../repository/DrizzleIngestDataRepository";

export function createServer(): FastifyInstance {
  const server = fastify();

  const ingestRepository = new DrizzleIngestDataRepository(db);
  const saveDataUseCase = new SaveData(ingestRepository);
  const ingestController = new IngestController(saveDataUseCase);

  registerErrorHandler(server);
  registerIngestRoutes(server, ingestController);

  return server;
}
