import pkg from 'pg';
const { Client } = pkg;

// Try to connect to 'postgres' first to verify credentials
const config = {
  user: 'postgres',
  password: 'Likhith@32',
  host: 'localhost',
  port: 5432,
  database: 'postgres'
};

async function test() {
  const client = new Client(config);
  try {
    console.log('⏳ Connecting to "postgres" database...');
    await client.connect();
    console.log('✅ Auth successful! Connected to "postgres".');
    
    const res = await client.query('SELECT datname FROM pg_database WHERE datname = $1', ['Jntu_Course']);
    if (res.rowCount === 0) {
      console.log('📂 Database "Jntu_Course" missing. Creating...');
      await client.query('CREATE DATABASE "Jntu_Course"');
      console.log('✅ Database created.');
    } else {
      console.log('✅ Database "Jntu_Course" exists.');
    }
  } catch (err) {
    console.error('❌ Error details:');
    console.error('Code:', err.code);
    console.error('Message:', err.message);
    if (err.detail) console.error('Detail:', err.detail);
    if (err.hint) console.error('Hint:', err.hint);
  } finally {
    await client.end();
  }
}

test();
