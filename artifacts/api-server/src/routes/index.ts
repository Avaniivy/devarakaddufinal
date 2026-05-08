import { Router, type IRouter } from "express";
import healthRouter from "./health";
import grovesRouter from "./groves";
import speciesRouter from "./species";
import legendsRouter from "./legends";
import alertsRouter from "./alerts";
import storageRouter from "./storage";
import authRouter from "./auth";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(storageRouter);
router.use(grovesRouter);
router.use(speciesRouter);
router.use(legendsRouter);
router.use(alertsRouter);

export default router;
