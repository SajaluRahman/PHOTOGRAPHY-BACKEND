import express from "express";
type Request = express.Request;
type Response = express.Response;
import GalleryCategory from "../../models/galleryPage/GalleryCategory.model.js";

export const addCategory = async (req: Request, res: Response) => {
  try {
    const { name } = req.body;
    if (!name?.trim()) {
      return res.status(400).json({ error: "Category name is required" });
    }
    const category = new GalleryCategory({ name: name.trim() });
    await category.save();
    res.json(category);
  } catch (error) {
    res.status(500).json({ error: "Failed to create category" });
  }
};

export const getCategories = async (req: Request, res: Response) => {
  try {
    const categories = await GalleryCategory.find().sort({ createdAt: -1 });
    res.json(categories);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch categories" });
  }
};

export const deleteCategory = async (req: Request, res: Response) => {
  try {
    const category = await GalleryCategory.findByIdAndDelete(req.params.id);
    if (!category) {
      return res.status(404).json({ error: "Category not found" });
    }
    res.json({ message: "Category deleted" });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete category" });
  }
};