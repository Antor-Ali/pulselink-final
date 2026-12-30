import { Router } from "express";
import { requireAuth } from "../../middlewares/auth";
import * as fundingsController from "./fundings.controller";

const router = Router();

// Public gateway callbacks (verified with SSLCommerz before any record is marked paid).
router.get("/callback/success", fundingsController.paymentSuccess);
router.post("/callback/success", fundingsController.paymentSuccess);
router.get("/callback/fail", fundingsController.paymentFailed);
router.post("/callback/fail", fundingsController.paymentFailed);
router.get("/callback/cancel", fundingsController.paymentCanceled);
router.post("/callback/cancel", fundingsController.paymentCanceled);
router.post("/ipn", fundingsController.paymentIpn);
router.get("/ipn", fundingsController.paymentIpn);

router.use(requireAuth);
router.post("/initiate", fundingsController.initiate);
router.get("/", fundingsController.listFundings);

export default router;
