import express, { Router} from "express";
type Request = express.Request;
type Response = express.Response;
import { addBanner, getBanner, deleteBanner } from "../../controllers/galleryPage/galleryBanner.controller.js";
import upload from "../../middleware/upload.js";
// Define Multer request type
interface MulterRequest extends Request {
  file?: Express.Multer.File;
}
const router = Router();
router.post("/", upload.single("image"), addBanner as (req: Request, res: Response) => Promise<void>);
router.get("/", getBanner);
router.delete("/", deleteBanner);

export default router;