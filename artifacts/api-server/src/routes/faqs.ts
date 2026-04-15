import { Router, type IRouter } from "express";
import { db, faqsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { CreateFaqBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/faqs", async (_req, res): Promise<void> => {
  const faqs = await db.select().from(faqsTable).orderBy(faqsTable.order);
  res.json(faqs);
});

router.post("/faqs", async (req, res): Promise<void> => {
  const parsed = CreateFaqBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [faq] = await db.insert(faqsTable).values(parsed.data).returning();
  res.status(201).json(faq);
});

router.delete("/faqs/:id", async (req, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(rawId, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }

  await db.delete(faqsTable).where(eq(faqsTable.id, id));
  res.sendStatus(204);
});

export default router;
