import express, { Router} from "express";
type Request = express.Request;
type Response = express.Response;
import { addBanner, getBanners, deleteBanner } from "../../controllers/homePage/banner.controller.js";
import upload from "../../middleware/upload.js";
interface MulterRequest extends Request {
  file?: Express.Multer.File;
}
const router = Router();

router.post("/", upload.single("image"), addBanner as (req: Request, res: Response) => Promise<void>);
router.get("/", getBanners);
router.delete("/:id", deleteBanner);

export default router;