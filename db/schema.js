import { sql } from 'drizzle-orm';
import {
  boolean,
  timestamp,
  doublePrecision,
  integer,
  jsonb,
  pgTable,
  text,
  varchar,
} from 'drizzle-orm/pg-core';

const uuidPrimary = (name) =>
  varchar(name, 36)
    .notNull()
    .default(sql`gen_random_uuid()`);

const withTimestamps = () => ({
  createdAt: timestamp('created_at').notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: timestamp('updated_at')
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
});

export const users = pgTable('users', {
  id: uuidPrimary('id').primaryKey(),
  email: varchar('email', 191).notNull().unique(),
  password: text('password'),
  passwordResetToken: varchar('password_reset_token', 191),
  passwordResetExpires: timestamp('password_reset_expires'),
  googleId: varchar('google_id', 64).unique(),
  authProvider: varchar('auth_provider', 32).notNull().default('password'),
  displayName: varchar('display_name', 191),
  photoURL: text('photo_url'),
  firstName: varchar('first_name', 191),
  lastName: varchar('last_name', 191),
  phone: varchar('phone', 32),
  college: varchar('college', 191),
  gender: varchar('gender', 32),
  dateOfBirth: timestamp('date_of_birth'),
  skills: jsonb('skills').default(sql`'[]'::jsonb`),
  interests: jsonb('interests').default(sql`'[]'::jsonb`),
  isAdmin: boolean('is_admin').notNull().default(false),
  isActive: boolean('is_active').notNull().default(true),
  emailVerified: boolean('email_verified').notNull().default(false),
  notifications: jsonb('notifications').default(
    sql`'{"email": true, "sms": false, "push": false}'::jsonb`
  ),
  totalCoursesEnrolled: integer('total_courses_enrolled').notNull().default(0),
  totalCoursesCompleted: integer('total_courses_completed').notNull().default(0),
  learningStreak: integer('learning_streak').notNull().default(0),
  lastLoginAt: timestamp('last_login_at'),
  ...withTimestamps(),
});

export const courses = pgTable('courses', {
  id: uuidPrimary('id').primaryKey(),
  title: varchar('title', 255).notNull(),
  description: text('description'),
  shortDescription: text('short_description'),
  instructor: varchar('instructor', 191),
  instructorBio: text('instructor_bio'),
  thumbnail: text('thumbnail'),
  bannerImage: text('banner_image'),
  previewVideo: text('preview_video'),
  price: integer('price').notNull(),
  originalPrice: integer('original_price'),
  currency: varchar('currency', 16).notNull().default('INR'),
  duration: doublePrecision('duration'),
  difficulty: varchar('difficulty', 64).notNull().default('beginner'),
  language: varchar('language', 64).notNull().default('English'),
  category: varchar('category', 191),
  modules: jsonb('modules').default(sql`'[]'::jsonb`),
  requirements: jsonb('requirements').default(sql`'[]'::jsonb`),
  whatYouLearn: jsonb('what_you_learn').default(sql`'[]'::jsonb`),
  contentAccessURL: text('content_access_url'),
  contentDescription: text('content_description'),
  totalEnrollments: integer('total_enrollments').notNull().default(0),
  averageRating: doublePrecision('average_rating').notNull().default(0),
  totalRatings: integer('total_ratings').notNull().default(0),
  isPublished: boolean('is_published').notNull().default(false),
  isFeatured: boolean('is_featured').notNull().default(false),
  isBestseller: boolean('is_bestseller').notNull().default(false),
  status: varchar('status', 64).notNull().default('draft'),
  contentType: varchar('content_type', 32).notNull().default('modules'),
  tags: jsonb('tags').default(sql`'[]'::jsonb`),
  metaDescription: text('meta_description'),
  slug: varchar('slug', 255),
  publishedAt: timestamp('published_at'),
  createdBy: varchar('created_by', 36).references(() => users.id),
  ...withTimestamps(),
});

export const enrollments = pgTable('enrollments', {
  id: uuidPrimary('id').primaryKey(),
  userId: varchar('user_id', 36)
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  courseId: varchar('course_id', 36)
    .notNull()
    .references(() => courses.id, { onDelete: 'cascade' }),
  courseTitle: varchar('course_title', 255),
  status: varchar('status', 64).notNull().default('PENDING'),
  enrolledAt: timestamp('enrolled_at').notNull().default(sql`CURRENT_TIMESTAMP`),
  completedAt: timestamp('completed_at'),
  paymentId: varchar('payment_id', 191),
  amount: integer('amount'),
  currency: varchar('currency', 16),
  couponCode: varchar('coupon_code', 64),
  couponDiscount: integer('coupon_discount').notNull().default(0),
  billingInfo: jsonb('billing_info'),
  progress: jsonb('progress').default(
    sql`'{"modulesCompleted": 0, "totalModules": 0, "completionPercentage": 0, "timeSpent": 0}'::jsonb`
  ),
  moduleProgress: jsonb('module_progress').default(sql`'[]'::jsonb`),
  taskProgress: jsonb('task_progress').default(sql`'{"totalTasks": 0, "completedTasks": 0, "completionPercentage": 0, "validated": false, "manualNotes": null, "validatedAt": null, "validatedBy": null}'::jsonb`),
  certificateIssued: boolean('certificate_issued').notNull().default(false),
  certificateDownloadable: boolean('certificate_downloadable').notNull().default(false),
  certificateUrl: text('certificate_url'),
  certificateIssuedAt: timestamp('certificate_issued_at'),
  certificateUnlockedAt: timestamp('certificate_unlocked_at'),
  ...withTimestamps(),
});

export const certifications = pgTable('certifications', {
  id: uuidPrimary('id').primaryKey(),
  userId: varchar('user_id', 36)
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  courseId: varchar('course_id', 36)
    .notNull()
    .references(() => courses.id, { onDelete: 'cascade' }),
  enrollmentId: varchar('enrollment_id', 36).references(() => enrollments.id, { onDelete: 'set null' }),
  status: varchar('status', 32).notNull().default('PENDING'),
  overallScore: doublePrecision('overall_score').notNull().default(0),
  completionPercentage: doublePrecision('completion_percentage').notNull().default(0),
  taskProgress: jsonb('task_progress').default(sql`'{"totalTasks": 0, "completedTasks": 0, "completionPercentage": 0, "validated": false, "manualNotes": null, "validatedAt": null, "validatedBy": null}'::jsonb`),
  validated: boolean('validated').notNull().default(false),
  reviewerNotes: text('reviewer_notes'),
  certificateUrl: text('certificate_url'),
  issuedAt: timestamp('issued_at'),
  expiresAt: timestamp('expires_at'),
  issuedBy: varchar('issued_by', 191),
  reviewedBy: varchar('reviewed_by', 191),
  reviewedAt: timestamp('reviewed_at'),
  metadata: jsonb('metadata').default(sql`'{}'::jsonb`),
  ...withTimestamps(),
});

export const payments = pgTable('payments', {
  id: uuidPrimary('id').primaryKey(),
  paymentId: varchar('payment_id', 191).notNull().unique(),
  orderId: varchar('order_id', 191),
  enrollmentId: varchar('enrollment_id', 36).references(() => enrollments.id),
  userId: varchar('user_id', 36).notNull().references(() => users.id),
  courseId: varchar('course_id', 36).notNull().references(() => courses.id),
  courseTitle: varchar('course_title', 255),
  amount: integer('amount').notNull(),
  currency: varchar('currency', 16).notNull().default('INR'),
  status: varchar('status', 64).notNull().default('created'),
  razorpayData: jsonb('razorpay_data'),
  couponCode: varchar('coupon_code', 64),
  couponDiscount: integer('coupon_discount').notNull().default(0),
  pricing: jsonb('pricing'),
  capturedAt: timestamp('captured_at'),
  refundedAt: timestamp('refunded_at'),
  refund: jsonb('refund'),
  ...withTimestamps(),
});

export const coupons = pgTable('coupons', {
  id: uuidPrimary('id').primaryKey(),
  code: varchar('code', 64).notNull().unique(),
  name: varchar('name', 191).notNull(),
  description: text('description'),
  type: varchar('type', 32).notNull(),
  value: integer('value').notNull(),
  minOrderAmount: integer('min_order_amount').notNull().default(0),
  maxDiscountAmount: integer('max_discount_amount'),
  usageLimit: integer('usage_limit'),
  usedCount: integer('used_count').notNull().default(0),
  usageLimitPerUser: integer('usage_limit_per_user').notNull().default(1),
  validFrom: timestamp('valid_from').notNull().default(sql`CURRENT_TIMESTAMP`),
  validUntil: timestamp('valid_until'),
  isActive: boolean('is_active').notNull().default(true),
  applicableCourses: jsonb('applicable_courses').default(sql`'[]'::jsonb`),
  applicableCategories: jsonb('applicable_categories').default(sql`'[]'::jsonb`),
  createdBy: varchar('created_by', 36).references(() => users.id),
  totalDiscountGiven: integer('total_discount_given').notNull().default(0),
  totalOrders: integer('total_orders').notNull().default(0),
  ...withTimestamps(),
});
