import express from "express";
import { v4 as uuidv4 } from "uuid";
type Request = express.Request;
type Response = express.Response;
import About from "../../models/HomePage/About.model.js";
import type { IAbout, IImage } from "../../models/HomePage/About.model.js";
import cloudinary from "../../middleware/cloudinary.js";
import { Model } from "mongoose";

// Define Multer request type
interface MulterRequest extends Request {
  file?: Express.Multer.File;
}

export const addAbout = async (req: MulterRequest, res: Response) => {
  try {
    // Ensure there's only one About document
    let about: IAbout = await (About as Model<IAbout>).findOne() ?? new About({ images: [] });

    // Check if adding a new image exceeds the limit
    if (about.images.length >= 1) {
      return res.status(400).json({ error: "Only one About image allowed" });
    }

    // Check if file is provided
    if (!req.file) {
      return res.status(400).json({ error: "No image file provided" });
    }

    // Upload to Cloudinary
    const result = await cloudinary.uploader.upload(
      `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`,
      { folder: "about" }
    );

    // Add the new image with a unique ID
    const image = {
      id: uuidv4(),
      imageUrl: result.secure_url,
      publicId: result.public_id,
    };
    about.images.push(image);
    await about.save();
    res.status(201).json(about);
  } catch (error) {
    res.status(500).json({ error: "Failed to add About image", details: error instanceof Error ? error.message : "Unknown error" });
  }
};

export const getAbout = async (req: Request, res: Response) => {
  try {
    const about = await (About as Model<IAbout>).findOne();
    if (!about) {
      return res.status(404).json({ images: [] });
    }
    res.status(200).json(about.images);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch About images", details: error instanceof Error ? error.message : "Unknown error" });
  }
};

export const deleteAbout = async (req: Request, res: Response) => {
  try {
    const { id } = req.params; // Expecting the image ID to delete
    const about = await (About as Model<IAbout>).findOne();
    if (!about) {
      return res.status(404).json({ error: "No About document found" });
    }

    const index = about.images.findIndex((image: IImage) => image.id === id);
    if (index === -1) {
      return res.status(404).json({ error: "Image not found in About" });
    }

    // Delete from Cloudinary
    const image = about.images[index];
    if (image?.publicId) {
      await cloudinary.uploader.destroy(image.publicId);
    }

    // Remove from database
    about.images.splice(index, 1);
    await about.save();

    res.status(200).json({ message: "About image deleted", images: about.images });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete About image", details: error instanceof Error ? error.message : "Unknown error" });
  }
};