import express, { Router} from "express";
type Request = express.Request;
type Response = express.Response;
import { addService, getServices, deleteService } from "../../controllers/homePage/service.controller.js";
import upload from "../../middleware/upload.js";
interface MulterRequest extends Request {
  file?: Express.Multer.File;
}
const router = Router();

router.post("/", upload.single("image"), addService as (req: Request, res: Response) => Promise<void>); // form-data: image, title, description
router.get("/", getServices);
router.delete("/:id", deleteService);

export default router;