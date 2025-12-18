import express from "express"
import { found, lost } from "../controllers/main.controller.js";
import upload from "../utils/multer.js";

const router = express.Router();

// POST /api/report-lost
router.post('/report-lost', upload.single('image'), lost);
// POST /api/report-found
router.post('/report-found', upload.single('image'), found);

export default router;