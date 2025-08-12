import { connectDB } from './config/db.js';
import { config } from './config/env.js';
import app from './app.js';

const start = async () => {
  await connectDB();
  app.listen(config.port, () => {
    console.log(`RivQEMS API running on port ${config.port}`);
  });
};

start();