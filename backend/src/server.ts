import { createApp } from './app.js';
import { ENV } from './config/env.js';

const app = createApp();
app.listen(ENV.port, () => {
  console.log(`CricArena backend listening on http://localhost:${ENV.port}`);
});
