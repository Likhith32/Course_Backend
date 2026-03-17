import 'dotenv/config';
import pkg from 'pg';
const { Client } = pkg;

// Use the credentials from the user but connect to the default 'postgres' database first
const connectionString = 'postgresql://postgres:Likhith232@localhost:5432/postgres';

async function diagnose() {
  const client = new Client({ connectionString });
  try {
    console.log('⏳ Attempting to connect to "postgres" database...');
    await client.connect();
    console.log('✅ Connection to "postgres" successful!');
    
    console.log('📂 Listing databases:');
    const dbRes = await client.query('SELECT datname FROM pg_database');
    console.table(dbRes.rows);
    
    console.log('👤 Listing users:');
    const userRes = await client.query('SELECT usename FROM pg_user');
    console.table(userRes.rows);
    
    // Check if Jntu_Course exists
    const hasDb = dbRes.rows.some(r => r.datname === 'Jntu_Course' || r.datname === 'jntu_course');
    if (!hasDb) {
      console.log('📂 Database "Jntu_Course" not found. Creating it...');
      // Use double quotes for mixed case
      await client.query('CREATE DATABASE "Jntu_Course"');
      console.log('✅ Database "Jntu_Course" created.');
    } else {
      console.log('✅ Database "Jntu_Course" already exists.');
    }
    
  } catch (err) {
    console.error('❌ Diagnostic failed:');
    console.error(err);
    if (err.message.includes('authentication failed')) {
      console.log('💡 TIP: Check if the password "Likhith232" or username "postgres" is correct for your local PG installation.');
    }
  } finally {
    await client.end();
  }
}

diagnose();
