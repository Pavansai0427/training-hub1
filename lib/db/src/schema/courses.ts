import {
  pgTable,
  text,
  serial,
  integer,
  boolean,
  numeric,
  timestamp,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const coursesTable = pgTable("courses", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description").notNull(),
  shortDescription: text("short_description").notNull(),
  category: text("category").notNull(),
  difficulty: text("difficulty").notNull(),
  duration: text("duration").notNull(),
  rating: numeric("rating", { precision: 3, scale: 2 }).notNull().default("4.5"),
  reviewCount: integer("review_count").notNull().default(0),
  imageUrl: text("image_url"),
  brochureUrl: text("brochure_url"),
  curriculum: text("curriculum").array().notNull().default([]),
  toolsCovered: text("tools_covered").array().notNull().default([]),
  skills: text("skills").array().notNull().default([]),
  instructorName: text("instructor_name").notNull(),
  instructorBio: text("instructor_bio").notNull(),
  instructorImageUrl: text("instructor_image_url"),
  placementInfo: text("placement_info").notNull(),
  isPublished: boolean("is_published").notNull().default(true),
  isTrending: boolean("is_trending").notNull().default(false),
  enrollmentCount: integer("enrollment_count").notNull().default(0),
  viewCount: integer("view_count").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const insertCourseSchema = createInsertSchema(coursesTable).omit({
  id: true,
  createdAt: true,
});
export type InsertCourse = z.infer<typeof insertCourseSchema>;
export type Course = typeof coursesTable.$inferSelect;
