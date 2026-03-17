import 'dotenv/config';
import { db, dbReady } from './db/index.js';
import { courses } from './db/schema.js';
import { randomUUID } from 'crypto';

const SEED_COUNT = 50;

const categories = [
  'Computer Science',
  'Mechanical Engineering',
  'Electronics & Communication',
  'Civil Engineering',
  'Business & Management',
  'Data Science & AI',
  'Soft Skills',
  'Cyber Security'
];

const instructors = [
  'Dr. Ramesh Babu',
  'Prof. Sarah Jenkins',
  'Dr. Amit Shah',
  'Ms. Elena Rodriguez',
  'Mr. David Miller',
  'Dr. Priya Sharma'
];

const levels = ['beginner', 'intermediate', 'advanced'];

async function seed() {
  console.log(`⏳ Waiting for database to be ready...`);
  await dbReady;

  console.log(`🚀 Seeding ${SEED_COUNT} demo courses into PostgreSQL...`);

  const demoCourses = [];

  for (let i = 1; i <= SEED_COUNT; i++) {
    const price = Math.floor(Math.random() * 5000) + 499;
    const category = categories[Math.floor(Math.random() * categories.length)];
    const instructor = instructors[Math.floor(Math.random() * instructors.length)];
    const level = levels[Math.floor(Math.random() * levels.length)];
    const id = randomUUID();

    demoCourses.push({
      id: id,
      title: `${category} Masterclass - Level ${i}`,
      slug: `${category.toLowerCase().replace(/ /g, '-')}-masterclass-${i}-${id.slice(0, 8)}`,
      description: `Comprehensive deep dive into ${category}. This course covers fundamental to advanced concepts taught by ${instructor}. Includes hands-on projects and certification.`,
      shortDescription: `Learn ${category} from experts.`,
      instructor: instructor,
      instructorBio: `${instructor} is a veteran professional with over 15 years of industry experience in ${category}.`,
      thumbnail: `https://picsum.photos/seed/${id}/400/225`,
      bannerImage: `https://picsum.photos/seed/${id}/1200/400`,
      price: price,
      originalPrice: price + Math.floor(Math.random() * 2000),
      currency: 'INR',
      duration: parseFloat((Math.random() * 40 + 5).toFixed(1)),
      difficulty: level,
      language: 'English',
      category: category,
      modules: [
        { title: 'Introduction', content: 'Basic concepts and overview' },
        { title: 'Foundations', content: 'Detailed foundation study' },
        { title: 'Practical Application', content: 'Hands-on projects' },
        { title: 'Final Assessment', content: 'Certification exam' }
      ],
      isPublished: true,
      isFeatured: i % 10 === 0,
      isBestseller: i % 15 === 0,
      status: 'published',
      totalEnrollments: Math.floor(Math.random() * 1000),
      averageRating: parseFloat((Math.random() * 1.5 + 3.5).toFixed(1)),
      totalRatings: Math.floor(Math.random() * 200),
      publishedAt: new Date(),
    });
  }

  try {
    await db.insert(courses).values(demoCourses);
    console.log(`✅ Successfully seeded ${SEED_COUNT} courses!`);
    process.exit(0);
  } catch (error) {
    console.error(`❌ Seeding failed:`, error.message);
    process.exit(1);
  }
}

seed();
