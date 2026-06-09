import { Router, type IRouter } from "express";
import healthRouter from "./health";
import chatRouter from "./chat";
import generateRouter from "./generate";
import flashcardsRouter from "./flashcards";
import summarizeRouter from "./summarize";

const router: IRouter = Router();

router.use(healthRouter);
router.use(chatRouter);
router.use(generateRouter);
router.use(flashcardsRouter);
router.use(summarizeRouter);

export default router;
