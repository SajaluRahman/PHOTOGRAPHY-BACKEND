import express from "express";
import { v4 as uuidv4 } from "uuid";
type Request = express.Request;
type Response = express.Response;
import cloudinary from "../../middleware/cloudinary.js";
import GalleryImage from "../../models/galleryPage/GalleryImage.model.js";
import type { IGalleryImage } from "../../models/galleryPage/GalleryImage.model.js";
import GalleryCategory from "../../models/galleryPage/GalleryCategory.model.js";
import type { IImage } from "../../models/galleryPage/GalleryImage.model.js";
import { Model } from "mongoose";

// Define Multer request type
interface MulterRequest extends Request {
  files?: Express.Multer.File[];
}

export const addImages = async (req: MulterRequest, res: Response) => {
  try {
    const { categoryId, highlights } = req.body;
    if (!categoryId) {
      return res.status(400).json({ error: "Category ID is required" });
    }

    const category = await GalleryCategory.findById(categoryId);
    if (!category) {
      return res.status(404).json({ error: "Category not found" });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: "No images uploaded" });
    }

    let highlightArray: boolean[];
    try {
      highlightArray = highlights ? JSON.parse(highlights) : [];
      if (!Array.isArray(highlightArray)) {
        throw new Error("Highlights must be an array");
      }
    } catch {
      highlightArray = new Array(req.files.length).fill(false);
    }

    let gallery: IGalleryImage = await (GalleryImage as Model<IGalleryImage>).findOne({ categoryId }) ?? new GalleryImage({ categoryId, images: [] });

    // Count current highlights
    const currentHighlightCount = gallery.images.filter((img: IImage) => img.highlight).length;
    const newHighlights = highlightArray.filter(h => h).length;
    
    if (currentHighlightCount + newHighlights > 6) {
      return res.status(400).json({ 
        error: `Cannot add ${newHighlights} more highlighted images. Maximum of 6 highlighted images allowed.`
      });
    }

    // Upload images to Cloudinary concurrently
    const uploadPromises = req.files.map(async (file, index) => {
      console.log("Uploading file to Cloudinary:", file.originalname);
      const result = await cloudinary.uploader.upload(
        `data:${file.mimetype};base64,${file.buffer.toString("base64")}`,
        { folder: `gallery_images/${categoryId}` }
      );
      return {
        id: uuidv4(),
        imageUrl: result.secure_url,
        publicId: result.public_id,
        highlight: highlightArray[index] || false,
      };
    });

    const uploadedImages: IImage[] = await Promise.all(uploadPromises);
    console.log("Saving to MongoDB:", uploadedImages);
    gallery.images.push(...uploadedImages);
    await gallery.save();

    res.status(201).json(gallery);
  } catch (err) {
    console.error("addImages error:", err);
    res.status(500).json({ error: "Failed to upload images", details: err instanceof Error ? err.message : "Unknown error" });
  }
};

export const getImages = async (req: Request, res: Response) => {
  try {
    const images = await (GalleryImage as Model<IGalleryImage>).find().populate("categoryId", "name");
    res.status(200).json(images);
  } catch (err) {
    console.error("getImages error:", err);
    res.status(500).json({ error: "Failed to fetch images", details: err instanceof Error ? err.message : "Unknown error" });
  }
};

export const deleteImage = async (req: Request, res: Response) => {
  try {
    const { categoryId, imageId } = req.params;
    const gallery = await (GalleryImage as Model<IGalleryImage>).findOne({ categoryId });
    if (!gallery) {
      return res.status(404).json({ error: "Category not found" });
    }

    const imageIndex = gallery.images.findIndex((img: IImage) => img.id === imageId);
    if (imageIndex === -1) {
      return res.status(404).json({ error: "Image not found" });
    }

    if (gallery.images[imageIndex]) {
      const publicId = gallery.images[imageIndex].publicId;
      if (publicId) {
        await cloudinary.uploader.destroy(publicId);
      }
    }

    gallery.images.splice(imageIndex, 1);
    await gallery.save();
    res.status(200).json(gallery);
  } catch (err) {
    console.error("deleteImage error:", err);
    res.status(500).json({ error: "Failed to delete image", details: err instanceof Error ? err.message : "Unknown error" });
  }
};

export const toggleHighlight = async (req: Request, res: Response) => {
  try {
    const { categoryId, imageId } = req.params;
    const { highlight } = req.body;

    if (typeof highlight !== "boolean") {
      return res.status(400).json({ error: "Highlight must be a boolean" });
    }

    const gallery = await (GalleryImage as Model<IGalleryImage>).findOne({ categoryId });
    if (!gallery) {
      return res.status(404).json({ error: "Category not found" });
    }

    const image = gallery.images.find((img: IImage) => img.id === imageId);
    if (!image) {
      return res.status(404).json({ error: "Image not found" });
    }

    if (highlight) {
      const highlightCount = gallery.images.filter((img: IImage) => img.highlight).length;
      if (highlightCount >= 6 && !image.highlight) {
        return res.status(400).json({ 
          error: "Cannot highlight image. Maximum of 6 highlighted images allowed."
        });
      }
    }

    image.highlight = highlight;
    await gallery.save();
    res.status(200).json(gallery);
  } catch (err) {
    console.error("toggleHighlight error:", err);
    res.status(500).json({ error: "Failed to toggle highlight", details: err instanceof Error ? err.message : "Unknown error" });
  }
};