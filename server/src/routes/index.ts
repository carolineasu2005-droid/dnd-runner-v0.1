import { FastifyInstance } from 'fastify';
import { healthRoutes } from './healthRoutes.js';
import { metaRoutes } from './metaRoutes.js';
import { campaignRoutes } from './campaignRoutes.js';
import { sessionRoutes } from './sessionRoutes.js';
import { characterRoutes } from './characterRoutes.js';
import { npcRoutes } from './npcRoutes.js';
import { locationRoutes } from './locationRoutes.js';
import { questRoutes } from './questRoutes.js';
import { diceRoutes } from './diceRoutes.js';
import { campaignLogRoutes } from './campaignLogRoutes.js';
import { aiDraftRoutes } from './aiDraftRoutes.js';
import { ruleEntryRoutes } from './ruleEntryRoutes.js';
import { backupRoutes } from './backupRoutes.js';
import { exportRoutes } from './exportRoutes.js';

export function registerRoutes(app: FastifyInstance) {
  healthRoutes(app);
  metaRoutes(app);
  campaignRoutes(app);
  sessionRoutes(app);
  characterRoutes(app);
  npcRoutes(app);
  locationRoutes(app);
  questRoutes(app);
  diceRoutes(app);
  campaignLogRoutes(app);
  aiDraftRoutes(app);
  ruleEntryRoutes(app);
  backupRoutes(app);
  exportRoutes(app);
}
