import "dotenv/config";
import Fastify from "fastify";
import { prisma } from "./plugins/prisma";
import planillasRoutes from "./routes/planillas";

const app = Fastify({
  logger: true,
});

app.register(planillasRoutes);
app.decorate("prisma", prisma);

app.listen({ port: 3001 }, (err) => {
  if (err) {
    app.log.error(err);
    process.exit(1);
  }
  console.log("Servidor escuchando en el puerto 3001");
});
