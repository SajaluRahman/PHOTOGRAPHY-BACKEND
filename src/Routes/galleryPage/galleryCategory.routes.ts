import { Router } from "express";
import { addCategory, getCategories, deleteCategory } from "../../controllers/galleryPage/galleryCategory.controller.js";

const router = Router();
router.post("/", addCategory);
router.get("/", getCategories);
router.delete("/:id", deleteCategory);

export default router;
