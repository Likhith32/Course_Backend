/* eslint-disable no-console */
import 'dotenv/config';
import dns from 'dns';
import pkg from 'pg';
const { Pool } = pkg;
import { drizzle } from 'drizzle-orm/node-postgres';
import bcrypt from 'bcryptjs';
import { randomUUID } from 'crypto';
import * as schema from './schema.js';

dns.setDefaultResultOrder('ipv4first');

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  throw new Error('DATABASE_URL is not set properly.');
}

const parsedDatabaseUrl = new URL(DATABASE_URL);
const isLocalDatabase = ['localhost', '127.0.0.1'].includes(parsedDatabaseUrl.hostname);

console.log(
  `Using database host "${parsedDatabaseUrl.hostname}" with database "${parsedDatabaseUrl.pathname.replace(/^\//, '')}".`
);

const pool = new Pool({
  connectionString: DATABASE_URL,
  ssl: isLocalDatabase
    ? false
    : {
        rejectUnauthorized: false
      }
});

pool.on('error', (err) => {
  console.error('Unexpected error on idle pg client', err);
  process.exit(-1);
});

const createTablesStatements = [
  `CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(36) NOT NULL PRIMARY KEY,
    email VARCHAR(191) NOT NULL UNIQUE,
    password TEXT,
    password_reset_token VARCHAR(191),
    password_reset_expires TIMESTAMP,
    google_id VARCHAR(64) UNIQUE,
    auth_provider VARCHAR(32) NOT NULL DEFAULT 'password',
    display_name VARCHAR(191),
    photo_url TEXT,
    first_name VARCHAR(191),
    last_name VARCHAR(191),
    phone VARCHAR(32),
    college VARCHAR(191),
    gender VARCHAR(32),
    date_of_birth TIMESTAMP,
    skills JSONB DEFAULT '[]'::jsonb,
    interests JSONB DEFAULT '[]'::jsonb,
    is_admin BOOLEAN NOT NULL DEFAULT FALSE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    email_verified BOOLEAN NOT NULL DEFAULT FALSE,
    notifications JSONB DEFAULT '{"email": true, "sms": false, "push": false}'::jsonb,
    total_courses_enrolled INTEGER NOT NULL DEFAULT 0,
    total_courses_completed INTEGER NOT NULL DEFAULT 0,
    learning_streak INTEGER NOT NULL DEFAULT 0,
    last_login_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
  );`,
  `CREATE TABLE IF NOT EXISTS courses (
    id VARCHAR(36) NOT NULL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    short_description TEXT,
    instructor VARCHAR(191),
    instructor_bio TEXT,
    thumbnail TEXT,
    banner_image TEXT,
    preview_video TEXT,
    price INTEGER NOT NULL,
    original_price INTEGER,
    currency VARCHAR(16) NOT NULL DEFAULT 'INR',
    duration DOUBLE PRECISION,
    difficulty VARCHAR(64) NOT NULL DEFAULT 'beginner',
    language VARCHAR(64) NOT NULL DEFAULT 'English',
    category VARCHAR(191),
    modules JSONB DEFAULT '[]'::jsonb,
    requirements JSONB DEFAULT '[]'::jsonb,
    what_you_learn JSONB DEFAULT '[]'::jsonb,
    content_access_url TEXT,
    content_description TEXT,
    total_enrollments INTEGER NOT NULL DEFAULT 0,
    average_rating DOUBLE PRECISION NOT NULL DEFAULT 0,
    total_ratings INTEGER NOT NULL DEFAULT 0,
    is_published BOOLEAN NOT NULL DEFAULT FALSE,
    is_featured BOOLEAN NOT NULL DEFAULT FALSE,
    is_bestseller BOOLEAN NOT NULL DEFAULT FALSE,
    status VARCHAR(64) NOT NULL DEFAULT 'draft',
    content_type VARCHAR(32) NOT NULL DEFAULT 'modules',
    tags JSONB DEFAULT '[]'::jsonb,
    meta_description TEXT,
    slug VARCHAR(255),
    published_at TIMESTAMP,
    created_by VARCHAR(36),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
  );`,
  `CREATE TABLE IF NOT EXISTS enrollments (
    id VARCHAR(36) NOT NULL PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    course_id VARCHAR(36) NOT NULL,
    course_title VARCHAR(255),
    status VARCHAR(64) NOT NULL DEFAULT 'PENDING',
    enrolled_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP,
    payment_id VARCHAR(191),
    amount INTEGER,
    currency VARCHAR(16),
    coupon_code VARCHAR(64),
    coupon_discount INTEGER NOT NULL DEFAULT 0,
    billing_info JSONB,
    progress JSONB DEFAULT '{"modulesCompleted": 0, "totalModules": 0, "completionPercentage": 0, "timeSpent": 0}'::jsonb,
    module_progress JSONB DEFAULT '[]'::jsonb,
    task_progress JSONB DEFAULT '{"totalTasks": 0, "completedTasks": 0, "completionPercentage": 0, "validated": false, "manualNotes": null, "validatedAt": null, "validatedBy": null}'::jsonb,
    certificate_issued BOOLEAN NOT NULL DEFAULT FALSE,
    certificate_downloadable BOOLEAN NOT NULL DEFAULT FALSE,
    certificate_url TEXT,
    certificate_issued_at TIMESTAMP,
    certificate_unlocked_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_enrollments_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_enrollments_course FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
  );`,
  `CREATE TABLE IF NOT EXISTS certifications (
    id VARCHAR(36) NOT NULL PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    course_id VARCHAR(36) NOT NULL,
    enrollment_id VARCHAR(36),
    status VARCHAR(32) NOT NULL DEFAULT 'PENDING',
    overall_score DOUBLE PRECISION NOT NULL DEFAULT 0,
    completion_percentage DOUBLE PRECISION NOT NULL DEFAULT 0,
    task_progress JSONB DEFAULT '{"totalTasks": 0, "completedTasks": 0, "completionPercentage": 0, "validated": false, "manualNotes": null, "validatedAt": null, "validatedBy": null}'::jsonb,
    validated BOOLEAN NOT NULL DEFAULT FALSE,
    reviewer_notes TEXT,
    certificate_url TEXT,
    issued_at TIMESTAMP,
    expires_at TIMESTAMP,
    issued_by VARCHAR(191),
    reviewed_by VARCHAR(191),
    reviewed_at TIMESTAMP,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_certifications_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_certifications_course FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
    CONSTRAINT fk_certifications_enrollment FOREIGN KEY (enrollment_id) REFERENCES enrollments(id) ON DELETE SET NULL
  );`,
  `CREATE TABLE IF NOT EXISTS payments (
    id VARCHAR(36) NOT NULL PRIMARY KEY,
    payment_id VARCHAR(191) NOT NULL UNIQUE,
    order_id VARCHAR(191),
    enrollment_id VARCHAR(36),
    user_id VARCHAR(36) NOT NULL,
    course_id VARCHAR(36) NOT NULL,
    course_title VARCHAR(255),
    amount INTEGER NOT NULL,
    currency VARCHAR(16) NOT NULL DEFAULT 'INR',
    status VARCHAR(64) NOT NULL DEFAULT 'created',
    razorpay_data JSONB,
    coupon_code VARCHAR(64),
    coupon_discount INTEGER NOT NULL DEFAULT 0,
    pricing JSONB,
    captured_at TIMESTAMP,
    refunded_at TIMESTAMP,
    refund JSONB,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_payments_enrollment FOREIGN KEY (enrollment_id) REFERENCES enrollments(id) ON DELETE SET NULL,
    CONSTRAINT fk_payments_user FOREIGN KEY (user_id) REFERENCES users(id),
    CONSTRAINT fk_payments_course FOREIGN KEY (course_id) REFERENCES courses(id)
  );`,
  `CREATE TABLE IF NOT EXISTS coupons (
    id VARCHAR(36) NOT NULL PRIMARY KEY,
    code VARCHAR(64) NOT NULL UNIQUE,
    name VARCHAR(191) NOT NULL,
    description TEXT,
    type VARCHAR(32) NOT NULL,
    value INTEGER NOT NULL,
    min_order_amount INTEGER NOT NULL DEFAULT 0,
    max_discount_amount INTEGER,
    usage_limit INTEGER,
    used_count INTEGER NOT NULL DEFAULT 0,
    usage_limit_per_user INTEGER NOT NULL DEFAULT 1,
    valid_from TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    valid_until TIMESTAMP,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    applicable_courses JSONB DEFAULT '[]'::jsonb,
    applicable_categories JSONB DEFAULT '[]'::jsonb,
    created_by VARCHAR(36),
    total_discount_given INTEGER NOT NULL DEFAULT 0,
    total_orders INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_coupons_created_by FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
  );`
];

const ensureColumnExists = async (client, tableName, columnName, columnDefinition) => {
  const query = `
    SELECT column_name 
    FROM information_schema.columns 
    WHERE table_name = $1 AND column_name = $2
  `;
  const { rows } = await client.query(query, [tableName, columnName]);
  if (!rows || rows.length === 0) {
    await client.query(`ALTER TABLE "${tableName}" ADD COLUMN ${columnDefinition}`);
  }
};

const initializeDatabase = async () => {
  const client = await pool.connect();
  try {
    for (const statement of createTablesStatements) {
      await client.query(statement);
    }
  } finally {
    client.release();
  }
};

const seedDefaultAdmin = async () => {
  const email = process.env.ADMIN_EMAIL?.trim();
  const password = process.env.ADMIN_PASSWORD?.trim();

  if (!email || !password) {
    console.warn('⚠️  Skipping default admin seed. Provide ADMIN_EMAIL and ADMIN_PASSWORD env vars to auto-create an admin user.');
    return;
  }

  const client = await pool.connect();
  try {
    const { rows } = await client.query('SELECT id FROM users WHERE email = $1', [email.toLowerCase()]);
    if (rows && rows.length > 0) {
      console.log(`ℹ️  Admin user already exists for ${email}. Skipping seed.`);
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const adminId = randomUUID();

    await client.query(
      `INSERT INTO users (
        id,
        email,
        password,
        display_name,
        first_name,
        last_name,
        is_admin,
        is_active,
        auth_provider,
        created_at,
        updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW(), NOW())`,
      [
        adminId,
        email.toLowerCase(),
        passwordHash,
        process.env.ADMIN_DISPLAY_NAME || 'Platform Admin',
        process.env.ADMIN_FIRST_NAME || 'Admin',
        process.env.ADMIN_LAST_NAME || '',
        true,
        true,
        'password'
      ]
    );

    console.log(`✅ Seeded default admin user (${email}). Remember to rotate ADMIN_PASSWORD after first login.`);
  } finally {
    client.release();
  }
};

export const db = drizzle(pool, { schema });
export const sqlConnection = pool;
export const dbReady = (async () => {
  try {
    await initializeDatabase();
    await seedDefaultAdmin();
    console.log('✅ Database schema ready (PostgreSQL)');
  } catch (error) {
    console.error('❌ Database initialization failed:', error);
    throw error;
  }
})();
