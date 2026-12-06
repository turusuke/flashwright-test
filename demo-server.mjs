import { startStoreServer } from './store-server.mjs';

const port = Number(process.env.DEMO_PORT) || 4173;
const { url } = await startStoreServer(port);
console.log(`Demo Store: ${url}`);
