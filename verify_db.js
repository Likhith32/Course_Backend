import 'dotenv/config';
import { dbReady } from './db/index.js';

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is not set properly.');
}

async function verify() {
  console.log('Initializing tables...');
  try {
    await dbReady;
    console.log('Connection successful!');
    process.exit(0);
  } catch (err) {
    console.error('Table initialization failed:');
    console.error(err.message);
    process.exit(1);
  }
}

verify();
