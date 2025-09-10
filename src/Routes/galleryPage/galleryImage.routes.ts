import express, { Router} from "express";
type Request = express.Request;
type Response = express.Response;
import { addImages, getImages, deleteImage, toggleHighlight } from "../../controllers/galleryPage/galleryImage.controller.js";
import upload from "../../middleware/upload.js";
// Define Multer request type
interface MulterRequest extends Request {
  file?: Express.Multer.File;
}
const router = Router();
router.post("/", upload.array("images", 10), addImages as (req: Request, res: Response) => Promise<void>);
router.get("/", getImages);
router.delete("/:categoryId/:imageId", deleteImage);
router.patch("/:categoryId/:imageId/highlight", toggleHighlight);

export default router;