import { buildApp } from './app.js';
import { appConfig } from './config/appConfig.js';

async function main() {
  const app = buildApp();

  try {
    await app.listen({
      port: appConfig.api.port,
      host: appConfig.api.host,
    });
    console.log(`Server running at http://${appConfig.api.host}:${appConfig.api.port}`);
    console.log(`App version: ${appConfig.appVersion}`);
    console.log(`Schema version: ${appConfig.schemaVersion}`);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
}

main();
