import { Router, type IRouter } from "express";
import { db, leadsTable, coursesTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

const router: IRouter = Router();

router.get("/admin/stats", async (_req, res): Promise<void> => {
  const [totalLeadsResult] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(leadsTable);

  const [totalDownloadsResult] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(leadsTable)
    .where(eq(leadsTable.type, "brochure"));

  const [totalCourseViewsResult] = await db
    .select({ total: sql<number>`coalesce(sum(view_count), 0)::int` })
    .from(coursesTable);

  const [totalCoursesResult] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(coursesTable);

  const [publishedCoursesResult] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(coursesTable)
    .where(eq(coursesTable.isPublished, true));

  const recentLeads = await db
    .select()
    .from(leadsTable)
    .orderBy(leadsTable.createdAt)
    .limit(5);

  const [brochureCount] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(leadsTable)
    .where(eq(leadsTable.type, "brochure"));

  const [contactCount] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(leadsTable)
    .where(eq(leadsTable.type, "contact"));

  const [enrollCount] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(leadsTable)
    .where(eq(leadsTable.type, "enroll"));

  res.json({
    totalLeads: totalLeadsResult?.count ?? 0,
    totalDownloads: totalDownloadsResult?.count ?? 0,
    totalCourseViews: totalCourseViewsResult?.total ?? 0,
    totalCourses: totalCoursesResult?.count ?? 0,
    publishedCourses: publishedCoursesResult?.count ?? 0,
    recentLeads,
    leadsByType: {
      brochure: brochureCount?.count ?? 0,
      contact: contactCount?.count ?? 0,
      enroll: enrollCount?.count ?? 0,
    },
  });
});

export default router;
