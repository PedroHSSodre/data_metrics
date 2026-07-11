import type { FastifyInstance } from "fastify";
import type { IngestBody, IngestController } from "../controllers/IngestController";

export function registerIngestRoutes(
  server: FastifyInstance,
  ingestController: IngestController
) {
  server.route<{ Body: IngestBody }>({
    method: "POST",
    url: "/api/ingest",
    schema: {
      body: {
        type: "object",
        required: ["serviceId", "level", "message", "timestamp"],
        properties: {
          serviceId: { type: "string", minLength: 1 },
          level: { type: "string", enum: ["info", "warn", "error", "critical"] },
          message: { type: "string", minLength: 1 },
          timestamp: { type: "string", format: "date-time" },
          metadata: { type: "object", additionalProperties: true },
        },
      },
      response: {
        202: {
          type: "object",
          properties: {
            status: { type: "string" },
            queueId: { type: "string" },
          },
        },
      },
    },
    handler: async (request, reply) => {
      const response = await ingestController.ingest(request.body);
      return reply.code(202).send(response);
    },
  });
}
