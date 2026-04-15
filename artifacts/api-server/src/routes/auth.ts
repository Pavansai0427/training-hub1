import { Router, type IRouter } from "express";
import { AdminLoginBody } from "@workspace/api-zod";

const router: IRouter = Router();

const ADMIN_USERNAME = process.env.ADMIN_USERNAME || "admin";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin123";

router.post("/auth/admin/login", async (req, res): Promise<void> => {
  req.log.info({ body: req.body, contentType: req.headers["content-type"] }, "Admin login attempt");
  const parsed = AdminLoginBody.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn({ errors: parsed.error.errors, body: req.body }, "Admin login validation failed");
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { username, password } = parsed.data;

  if (username !== ADMIN_USERNAME || password !== ADMIN_PASSWORD) {
    res.status(401).json({ error: "Invalid credentials" });
    return;
  }

  res.json({
    token: `admin_token_${Date.now()}`,
    user: {
      id: 1,
      username: ADMIN_USERNAME,
      role: "super_admin",
    },
  });
});

export default router;
