import express, { Router} from "express";
type Request = express.Request;
type Response = express.Response;
import { addAbout, getAbout, deleteAbout } from "../../controllers/homePage/about.controller.js";
import upload from "../../middleware/upload.js";
interface MulterRequest extends Request {
  file?: Express.Multer.File;
}
const router = Router();

router.post("/", upload.single("image"), addAbout as (req: Request, res: Response) => Promise<void>); // form-data: image, description
router.get("/", getAbout);
router.delete("/:id", deleteAbout);

export default router;
