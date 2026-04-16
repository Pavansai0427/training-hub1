import { Router, type IRouter } from "express";
import healthRouter from "./health";
import coursesRouter from "./courses";
import leadsRouter from "./leads";
import authRouter from "./auth";
import adminRouter from "./admin";
import testimonialsRouter from "./testimonials";
import faqsRouter from "./faqs";
import statsRouter from "./stats";

const router: IRouter = Router();

router.use(healthRouter);
router.use(coursesRouter);
router.use(leadsRouter);
router.use(authRouter);
router.use(adminRouter);
router.use(testimonialsRouter);
router.use(faqsRouter);
router.use(statsRouter);

export default router;
