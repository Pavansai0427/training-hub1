import { Router, type IRouter } from "express";
import { db, coursesTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

const router: IRouter = Router();

router.get("/stats/site", async (_req, res): Promise<void> => {
  const [totalCoursesResult] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(coursesTable)
    .where(eq(coursesTable.isPublished, true));

  const [ratingResult] = await db
    .select({ avg: sql<number>`coalesce(avg(rating::numeric), 4.8)` })
    .from(coursesTable)
    .where(eq(coursesTable.isPublished, true));

  const rawAvg = ratingResult?.avg ?? 4.8;
  const avgRating = parseFloat(Number(rawAvg).toFixed(1));

  res.json({
    totalLearners: 12500,
    placementRate: 94.5,
    avgRating,
    totalCourses: totalCoursesResult?.count ?? 12,
    companiesHiring: 150,
  });
});

export default router;
