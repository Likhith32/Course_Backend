import 'dotenv/config';
import { dbReady, db } from './db/index.js';
import { courses } from './db/schema.js';

async function verifySupabase() {
  console.log('🚀 Initializing Supabase Database...');
  
  try {
    // 1. Wait for schema initialization (auto-run by dbReady)
    await dbReady;
    console.log('✅ Schema tables initialized successfully.');

    // 2. Check if courses exist
    const existingCourses = await db.select().from(courses).limit(1);
    
    if (existingCourses.length === 0) {
      console.log('ℹ️  No courses found on Supabase. Recommended: Run "node seed_courses.js"');
    } else {
      console.log(`✅ Found ${existingCourses.length} courses on Supabase.`);
    }

    console.log('\n🎉 Migration Step 1 Complete!');
    console.log('👉 Next: Run the SQL in "supabase_rls.sql" in your Supabase SQL Editor.');
    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

verifySupabase();
