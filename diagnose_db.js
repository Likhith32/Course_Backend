import 'dotenv/config';
import pkg from 'pg';

const { Client } = pkg;
const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL is not set properly.');
}

const parsedConnectionString = new URL(connectionString);
const isLocalDatabase = ['localhost', '127.0.0.1'].includes(parsedConnectionString.hostname);

async function diagnose() {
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

    const result = await client.query(
      'SELECT current_database() AS database_name, current_user AS user_name'
    );

    console.table(result.rows);
  } catch (err) {
    console.error('Diagnostic failed:');
    console.error(err);
  } finally {
    await client.end();
  }
}

diagnose();
