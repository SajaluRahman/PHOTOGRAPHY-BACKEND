import express, { Router} from "express";
type Request = express.Request;
type Response = express.Response;
import { addMeetPhotography, getMeetPhotography, deleteMeetPhotography } from "../../controllers/homePage/meet.controller.js";
import upload from "../../middleware/upload.js";
interface MulterRequest extends Request {
  file?: Express.Multer.File;
}
const router = Router();

router.post("/", upload.single("image"), addMeetPhotography as (req: Request, res: Response) => Promise<void>);
router.get("/", getMeetPhotography);
router.delete("/:id", deleteMeetPhotography);

export default router;
