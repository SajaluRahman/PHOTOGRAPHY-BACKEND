  import express from "express";
  type Request = express.Request;
  type Response = express.Response;
  import Review from "../../models/HomePage/Review.model.js";

  export const addReview = async (req: Request, res: Response) => {
    try {
      const { name, category, date, message } = req.body;
      if (!name || !message) return res.status(400).json({ error: "Name and message are required" });

      const review = new Review({
        name,
        category,
        date: date ? new Date(date) : undefined,
        message
      });
      await review.save();
      res.json(review);
    } catch (error) {
      res.status(500).json({ error: "Failed to add review" });
    }
  };

  export const getReviews = async (req: Request, res: Response) => {
    try {
      const reviews = await Review.find().sort({ createdAt: -1 });
      res.json(reviews);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch reviews" });
    }
  };

  export const deleteReview = async (req: Request, res: Response) => {
    try {
      await Review.findByIdAndDelete(req.params.id);
      res.json({ message: "Review deleted" });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete review" });
    }
  };