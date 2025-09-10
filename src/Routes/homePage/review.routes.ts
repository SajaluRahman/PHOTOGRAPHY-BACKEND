import { Router } from "express";
import { addReview, getReviews, deleteReview } from "../../controllers/homePage/review.controller.js";

const router = Router();

router.post("/", addReview); // JSON body: name, category, date(optional), message
router.get("/", getReviews);
router.delete("/:id", deleteReview);

export default router;