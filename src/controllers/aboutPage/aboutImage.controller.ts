import express from "express";
import { v4 as uuidv4 } from "uuid";
type Request = express.Request;
type Response = express.Response;
import cloudinary from "../../middleware/cloudinary.js";
import AboutImage from "../../models/aboutPage/AboutImage.model.js";
import type { IImage, IAboutImage } from "../../models/aboutPage/AboutImage.model.js";

// Define Multer request type
interface MulterRequest extends Request {
  file?: Express.Multer.File;
}

export const uploadAboutImage = async (req: MulterRequest, res: Response) => {
  try {
    // Check if file is provided
    if (!req.file) {
      return res.status(400).json({ error: "No image file provided" });
    }

    // Ensure only one AboutImage document
    let aboutImage: IAboutImage | null = await AboutImage.findOne();
    if (!aboutImage) {
      aboutImage = new AboutImage({ images: [] });
    }

    // Check if adding a new image exceeds the limit
    if (aboutImage.images.length >= 1) {
      return res.status(400).json({ error: "Only one AboutImage allowed" });
    }

    // Upload to Cloudinary
    console.log("Uploading file to Cloudinary:", req.file.originalname);
    const result = await cloudinary.uploader.upload(
      `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`,
      { folder: "about_images" }
    );

    // Add the new image with a unique ID
    const image: IImage = {
      id: uuidv4(),
      imageUrl: result.secure_url,
      publicId: result.public_id,
    };
    aboutImage.images.push(image);
    console.log("Saving to MongoDB:", image);
    await aboutImage.save();

    res.json({ message: "About image uploaded successfully", aboutImage });
  } catch (error) {
    console.error("uploadAboutImage error:", error);
    res.status(500).json({ error: "Failed to upload about image" });
  }
};

export const getAboutImage = async (req: Request, res: Response) => {
  try {
    const aboutImage = await AboutImage.findOne();
    if (!aboutImage) {
      return res.json({ images: [] });
    }
    res.json(aboutImage.images);
  } catch (error) {
    console.error("getAboutImage error:", error);
    res.status(500).json({ error: "Failed to fetch about image" });
  }
};

export const deleteAboutImage = async (req: Request, res: Response) => {
  try {
    const aboutImage = await AboutImage.findOne();
    if (!aboutImage) {
      return res.status(404).json({ error: "No AboutImage found" });
    }

    if (aboutImage.images.length > 0 && aboutImage.images[0]) {
      const publicId = aboutImage.images[0].publicId;
      if (publicId) {
        await cloudinary.uploader.destroy(publicId);
      }
    }

    await AboutImage.deleteMany({});
    res.json({ message: "About image deleted successfully", images: [] });
  } catch (error) {
    console.error("deleteAboutImage error:", error);
    res.status(500).json({ error: "Failed to delete about image" });
  }
};