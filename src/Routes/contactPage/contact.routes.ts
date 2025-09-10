import express, { Router} from "express";
type Request = express.Request;
type Response = express.Response;
import { uploadContactBanner, getContactBanner, deleteContactBanner } from "../../controllers/contactPage/contact.controller.js";
import upload from "../../middleware/upload.js";

// Define Multer request type
interface MulterRequest extends Request {
  file?: Express.Multer.File;
}
const router = Router();

router.post("/", upload.single("image"), uploadContactBanner as (req: Request, res: Response) => Promise<void>);
router.get("/", getContactBanner);
router.delete("/", deleteContactBanner);

export default router;