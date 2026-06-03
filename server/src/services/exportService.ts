import { notImplemented } from '../lib/errors.js';

export const exportService = {
  async exportCampaign(_campaignId: string) {
    notImplemented('Campaign export not yet implemented.');
  },
  async exportCharacter(_characterId: string) {
    notImplemented('Character export not yet implemented.');
  },
  async listExports() {
    notImplemented('Export listing not yet implemented.');
  },
};
