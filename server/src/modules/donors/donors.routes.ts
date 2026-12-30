import { Router } from "express";
import * as donorsController from "./donors.controller";

const router = Router();

router.get("/search", donorsController.search);

export default router;
