import type { FastifyInstance } from 'fastify';

export default async function planillasRoutes(fastify: FastifyInstance) {
    fastify.get('/', async (request, reply) => {
        return { message: 'API planillas funcionando' };
    });
}

