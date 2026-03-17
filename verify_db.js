import 'dotenv/config';
import pkg from 'pg';
const { Client } = pkg;
import { dbReady } from './db/index.js';

const connectionString = process.env.DATABASE_URL || 'postgresql://postgres:Likhith232@localhost:5432/Jntu_Course';
const baseConnectionString = connectionString.replace(/\/([^\/]+)$/, '/postgres');

async function ensureDatabaseExists() {
  const client = new Client({ connectionString: baseConnectionString });
  try {
    await client.connect();
    console.log('🔗 Connected to system "postgres" database.');
    
    // Check if Jntu_Course exists
    const res = await client.query("SELECT 1 FROM pg_database WHERE datname = 'Jntu_Course'");
    if (res.rowCount === 0) {
      console.log('📂 Database "Jntu_Course" not found. Creating it now...');
      await client.query('CREATE DATABASE "Jntu_Course"');
      console.log('✅ Database "Jntu_Course" created successfully.');
    } else {
      console.log('✅ Database "Jntu_Course" already exists.');
    }
  } catch (err) {
    console.error('❌ Failed to verify/create database:');
    console.error(err.message);
    // Don't exit here, maybe it already exists but we couldn't list it
  } finally {
    await client.end();
  }
}

async function verify() {
  await ensureDatabaseExists();
  
  console.log('⏳ Initializing tables...');
  try {
    await dbReady;
    console.log('✅ Connection successful!');
    console.log('✅ All tables (users, courses, enrollments, certifications, payments, coupons) have been verified/created.');
    process.exit(0);
  } catch (err) {
    console.error('❌ Table Initialization failed:');
    console.error(err.message);
    process.exit(1);
  }
}

verify();
