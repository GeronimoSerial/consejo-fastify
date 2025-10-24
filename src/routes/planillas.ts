import { fastify, type FastifyInstance } from "fastify";
import { prisma } from "../plugins/prisma";
// export default async function planillasRoutes(fastify: FastifyInstance) {
//   fastify.get("/", async (request, reply) => {
//     return { message: "API planillas funcionando" };
//   });
// }

export default async function planillasRoutes(fastify: FastifyInstance) {
  fastify.get(
    "/planillas",
    {
      schema: {
        querystring: listQuerySchema,
      },
    },
    async (request, reply) => {
      const q = request.query as any;
      const page = Number(q.page ?? 1);
      const pageSize = Number(q.pageSize ?? 20);
      const skip = (page - 1) * pageSize;
      const take = pageSize;

      const where = buildWhere(q);

      // order by fecha_envio desc por defecto
      const orderBy = [
        { fecha_envio: "desc" as const },
        { id_escuela: "asc" as const },
      ];

      const [rows, total] = await Promise.all([
        prisma.planilla_novedades.findMany({
          where,
          select: planillaSelect,
          skip,
          take,
          orderBy,
        }),
        prisma.planilla_novedades.count({ where }),
      ]);
      return {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize),
        data: rows,
      };
    }
  );

  fastify.get("/planillas/:id", async (request, reply) => {
    const { id } = request.params as { id: string };

    const planilla = await prisma.planilla_novedades.findUnique({
      where: { id_planilla: Number(id) },
      select: {
        id_planilla: true,
        anio: true,
        mes: true,
        estado: true,
        fecha_envio: true,
        datos: true,
        escuela: {
          select: {
            id_escuela: true,
            nombre: true,
            cue: true,
            categoria: {
              select: { descripcion: true },
            },
            zona: {
              select: { descripcion: true },
            },
          },
        },
        usuario: {
          select: {
            id_usuario: true,
            username: true,
            persona: {
              select: {
                id_persona: true,
                nombre: true,
                apellido: true,
                mail: true,
              },
            },
            rol: { select: { codigo: true } },
          },
        },
      },
    });

    if (!planilla) {
      reply.status(404);
      return { message: "Planilla no encontrada" };
    }

    return reply.send({
      data: planilla,
    });
  });
}

const listQuerySchema = {
  type: "object",
  properties: {
    anio: { type: "integer", minimum: 2000, maximum: 2100 },
    mes: { type: "integer", minimum: 1, maximum: 12 },
    estado: { type: "string" },
    id_escuela: { type: "integer" },
    q: { type: "string", minLength: 2 },
    page: { type: "integer", minimum: 1 },
    pageSize: { type: "integer", minimum: 1, maximum: 100 },
  },
  additionalProperties: false,
};

function buildWhere(q: any) {
  const where: any = {};
  if (q.anio) where.anio = Number(q.anio);
  if (q.mes) where.mes = Number(q.mes);
  if (q.estado) where.estado = q.estado;
  if (q.id_escuela) where.id_escuela = Number(q.id_escuela);

  if (q.q) {
    where.OR = [
      {
        escuela: { nombre: { contains: q.q, mode: "insensitive" } },
      },
      {
        escuela: { cue: { equals: Number(q.q) || 0 } },
      },
    ];
  }
  return where;
}

// selección de campos y relaciones

const planillaSelect = {
  id_planilla: true,
  anio: true,
  mes: true,
  estado: true,
  id_escuela: true,
  fecha_envio: true,
  escuela: {
    select: {
      id_escuela: true,
      nombre: true,
      cue: true,
    },
  },
  usuario: {
    select: {
      id_usuario: true,
      username: true,
      persona: {
        select: {
          id_persona: true,
          nombre: true,
          apellido: true,
        },
      },
    },
  },
};
