import express, { Router} from "express";
type Request = express.Request;
type Response = express.Response;
import upload from "../../middleware/upload.js";
import { uploadAboutImage, getAboutImage, deleteAboutImage } from "../../controllers/aboutPage/aboutImage.controller.js";

// Define Multer request type
interface MulterRequest extends Request {
  file?: Express.Multer.File;
}

const router = Router();

router.post("/", upload.single("image"), uploadAboutImage as (req: Request, res: Response) => Promise<void>);
router.get("/", getAboutImage);
router.delete("/", deleteAboutImage);

export default router;