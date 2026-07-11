import "dotenv/config";
import { createServer } from "./infra/http/createServer";

const server = createServer();

server.listen(
  { host: "0.0.0.0", port: Number(process.env.PORT ?? 8080) },
  (err, address) => {
    if (err) {
      console.error(err);
      process.exit(1);
    }
    console.log(`Server listening at ${address}`);
  }
);