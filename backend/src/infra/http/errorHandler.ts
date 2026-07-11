import type { FastifyInstance } from "fastify";
import { PersistenceError } from "../../application/errors/PersistenceError";
import { InvalidInputError } from "../../domain/errors/InvalidInputError";

type FastifyValidationError = {
  validation?: unknown;
  message?: string;
};

function isFastifyValidationError(error: unknown): error is FastifyValidationError {
  return typeof error === "object" && error !== null && "validation" in error;
}

export function registerErrorHandler(server: FastifyInstance) {
  server.setErrorHandler((error, request, reply) => {
    if (isFastifyValidationError(error) && error.validation) {
      return reply.code(400).send({
        status: "error",
        message: "Invalid request payload",
        details: error.message ?? "Validation failed",
      });
    }

    if (error instanceof InvalidInputError) {
      return reply.code(400).send({
        status: "error",
        message: error.message,
      });
    }

    if (error instanceof PersistenceError) {
      return reply.code(500).send({
        status: "error",
        message: "Persistence layer failure",
      });
    }

    request.log.error(error);
    return reply.code(500).send({
      status: "error",
      message: "Internal server error",
    });
  });
}
