export const appConfig = {
  api: {
    port: parseInt(process.env.API_PORT || '3001', 10),
    host: process.env.API_HOST || 'localhost',
  },
  appVersion: '0.1.0',
};
