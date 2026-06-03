import { FastifyInstance } from 'fastify';
import { healthRoutes } from './healthRoutes.js';

export function registerRoutes(app: FastifyInstance) {
  healthRoutes(app);
}
