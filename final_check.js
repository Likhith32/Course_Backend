import 'dotenv/config';
import pkg from 'pg';

const { Client } = pkg;
const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL is not set properly.');
}

const parsedConnectionString = new URL(connectionString);
const isLocalDatabase = ['localhost', '127.0.0.1'].includes(parsedConnectionString.hostname);

async function test() {
  const client = new Client({
    connectionString,
    ssl: isLocalDatabase
      ? false
      : {
          rejectUnauthorized: false
        }
  });

  try {
    console.log('Checking configured DATABASE_URL connection...');
    await client.connect();

    const res = await client.query(
      'SELECT current_database() AS database_name, current_user AS user_name'
    );

    console.table(res.rows);
  } catch (err) {
    console.error('Error details:');
    console.error('Code:', err.code);
    console.error('Message:', err.message);
    if (err.detail) console.error('Detail:', err.detail);
    if (err.hint) console.error('Hint:', err.hint);
  } finally {
    await client.end();
  }
}

test();
