import { buildApp } from './app.js';
import { appConfig } from './config/appConfig.js';

async function main() {
  const app = buildApp();
  await app.listen({ port: appConfig.api.port, host: appConfig.api.host });
  console.log(`Server running at http://${appConfig.api.host}:${appConfig.api.port}`);
  console.log(`App version: ${appConfig.appVersion}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
