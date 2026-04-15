import { Router, type IRouter } from "express";
import { db, leadsTable, otpsTable } from "@workspace/db";
import { eq, and, gt } from "drizzle-orm";
import {
  CreateLeadBody,
  SendOtpBody,
  VerifyOtpBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

function generateOtp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

router.get("/leads", async (_req, res): Promise<void> => {
  const leads = await db
    .select()
    .from(leadsTable)
    .orderBy(leadsTable.createdAt);
  res.json(leads);
});

router.post("/leads", async (req, res): Promise<void> => {
  const parsed = CreateLeadBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [lead] = await db.insert(leadsTable).values(parsed.data).returning();
  res.status(201).json(lead);
});

router.post("/leads/send-otp", async (req, res): Promise<void> => {
  const parsed = SendOtpBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { phone } = parsed.data;
  const otp = generateOtp();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

  await db.delete(otpsTable).where(eq(otpsTable.phone, phone));

  await db.insert(otpsTable).values({ phone, otp, expiresAt });

  req.log.info({ phone, otp }, "OTP generated (demo mode - check logs)");

  res.json({ success: true, message: `OTP sent to ${phone}. (Demo: ${otp})` });
});

router.post("/leads/verify-otp", async (req, res): Promise<void> => {
  const parsed = VerifyOtpBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { phone, otp } = parsed.data;
  const now = new Date();

  const [record] = await db
    .select()
    .from(otpsTable)
    .where(
      and(
        eq(otpsTable.phone, phone),
        eq(otpsTable.otp, otp),
        eq(otpsTable.isUsed, false),
        gt(otpsTable.expiresAt, now)
      )
    );

  if (!record) {
    res.json({ success: false, message: "Invalid or expired OTP" });
    return;
  }

  await db
    .update(otpsTable)
    .set({ isUsed: true })
    .where(eq(otpsTable.id, record.id));

  res.json({
    success: true,
    message: "OTP verified successfully",
    token: `verified_${phone}_${Date.now()}`,
  });
});

export default router;
