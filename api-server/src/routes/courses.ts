import { Router, type IRouter } from "express";
import { eq, ilike, and, sql } from "drizzle-orm";
import { db, coursesTable } from "@workspace/db";
import {
  GetCoursesQueryParams,
  GetCourseParams,
  CreateCourseBody,
  UpdateCourseParams,
  UpdateCourseBody,
  DeleteCourseParams,
  ToggleCoursePublishParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/courses", async (req, res): Promise<void> => {
  const parsed = GetCoursesQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { category, difficulty, search, published } = parsed.data;

  const conditions = [];
  if (category) conditions.push(eq(coursesTable.category, category));
  if (difficulty) conditions.push(eq(coursesTable.difficulty, difficulty));
  if (search) {
    conditions.push(ilike(coursesTable.title, `%${search}%`));
  }
  if (published !== undefined) {
    conditions.push(eq(coursesTable.isPublished, published));
  }

  const courses = await db
    .select()
    .from(coursesTable)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(coursesTable.createdAt);

  res.json(
    courses.map((c) => ({
      ...c,
      rating: Number(c.rating),
    }))
  );
});

router.get("/courses/trending", async (_req, res): Promise<void> => {
  const courses = await db
    .select()
    .from(coursesTable)
    .where(and(eq(coursesTable.isTrending, true), eq(coursesTable.isPublished, true)))
    .limit(6);

  res.json(
    courses.map((c) => ({
      ...c,
      rating: Number(c.rating),
    }))
  );
});

router.get("/courses/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }

  const [course] = await db
    .select()
    .from(coursesTable)
    .where(eq(coursesTable.id, id));

  if (!course) {
    res.status(404).json({ error: "Course not found" });
    return;
  }

  await db
    .update(coursesTable)
    .set({ viewCount: course.viewCount + 1 })
    .where(eq(coursesTable.id, id));

  res.json({ ...course, rating: Number(course.rating) });
});

router.post("/courses", async (req, res): Promise<void> => {
  const parsed = CreateCourseBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const data = parsed.data;
  const slug = data.slug || data.title.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");

  const [course] = await db
    .insert(coursesTable)
    .values({
      ...data,
      slug,
      rating: data.rating ? String(data.rating) : "4.5",
      curriculum: data.curriculum ?? [],
      toolsCovered: data.toolsCovered ?? [],
      skills: data.skills ?? [],
    })
    .returning();

  res.status(201).json({ ...course, rating: Number(course.rating) });
});

router.put("/courses/:id", async (req, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(rawId, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }

  const parsed = UpdateCourseBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const data = parsed.data;
  const [course] = await db
    .update(coursesTable)
    .set({
      ...data,
      rating: data.rating != null ? String(data.rating) : undefined,
    })
    .where(eq(coursesTable.id, id))
    .returning();

  if (!course) {
    res.status(404).json({ error: "Course not found" });
    return;
  }

  res.json({ ...course, rating: Number(course.rating) });
});

router.delete("/courses/:id", async (req, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(rawId, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }

  await db.delete(coursesTable).where(eq(coursesTable.id, id));
  res.sendStatus(204);
});

router.patch("/courses/:id/toggle-publish", async (req, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(rawId, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }

  const [existing] = await db.select().from(coursesTable).where(eq(coursesTable.id, id));
  if (!existing) {
    res.status(404).json({ error: "Course not found" });
    return;
  }

  const [course] = await db
    .update(coursesTable)
    .set({ isPublished: !existing.isPublished })
    .where(eq(coursesTable.id, id))
    .returning();

  res.json({ ...course, rating: Number(course.rating) });
});

export default router;
