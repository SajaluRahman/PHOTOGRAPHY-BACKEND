import express, { Router} from "express";
type Request = express.Request;
type Response = express.Response;
import upload from "../../middleware/upload.js";
import { uploadAboutBanner, getAboutBanner, deleteAboutBanner } from "../../controllers/aboutPage/aboutBanner.controller.js";

// Define Multer request type
interface MulterRequest extends Request {
  file?: Express.Multer.File;
}

const router = Router();

router.post("/", upload.single("image"), uploadAboutBanner as (req: Request, res: Response) => Promise<void>);
router.get("/", getAboutBanner);
router.delete("/", deleteAboutBanner);

export default router;