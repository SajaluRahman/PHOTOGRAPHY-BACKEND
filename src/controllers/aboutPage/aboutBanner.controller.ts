import express from "express";
import { v4 as uuidv4 } from "uuid";
type Request = express.Request;
type Response = express.Response;
import cloudinary from "../../middleware/cloudinary.js";
import AboutBanner from "../../models/aboutPage/AboutBanner.model.js";
import type { IImage, IAboutBanner } from "../../models/aboutPage/AboutBanner.model.js";

// Define Multer request type
interface MulterRequest extends Request {
  file?: Express.Multer.File;
}

export const uploadAboutBanner = async (req: MulterRequest, res: Response) => {
  try {
    // Check if file is provided
    if (!req.file) {
      return res.status(400).json({ error: "No image file provided" });
    }

    // Ensure only one AboutBanner document
    let banner: IAboutBanner | null = await AboutBanner.findOne();
    if (!banner) {
      banner = new AboutBanner({ images: [] });
    }

    // Check if adding a new image exceeds the limit
    if (banner.images.length >= 1) {
      return res.status(400).json({ error: "Only one AboutBanner image allowed" });
    }

    // Upload to Cloudinary
    console.log("Uploading file to Cloudinary:", req.file.originalname);
    const result = await cloudinary.uploader.upload(
      `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`,
      { folder: "about_banners" }
    );

    // Add the new image with a unique ID
    const image: IImage = {
      id: uuidv4(),
      imageUrl: result.secure_url,
      publicId: result.public_id,
    };
    banner.images.push(image);
    console.log("Saving to MongoDB:", image);
    await banner.save();

    res.json({ message: "About banner uploaded successfully", banner });
  } catch (error) {
    console.error("uploadAboutBanner error:", error);
    res.status(500).json({ error: "Failed to upload banner" });
  }
};

export const getAboutBanner = async (req: Request, res: Response) => {
  try {
    const banner = await AboutBanner.findOne();
    if (!banner) {
      return res.json({ images: [] });
    }
    res.json(banner.images);
  } catch (error) {
    console.error("getAboutBanner error:", error);
    res.status(500).json({ error: "Failed to fetch banner" });
  }
};

export const deleteAboutBanner = async (req: Request, res: Response) => {
  try {
    const banner = await AboutBanner.findOne();
    if (!banner) {
      return res.status(404).json({ error: "No AboutBanner found" });
    }

    if (banner.images.length > 0 && banner.images[0]) {
      const publicId = banner.images[0].publicId;
      if (publicId) {
        await cloudinary.uploader.destroy(publicId);
      }
    }

    await AboutBanner.deleteMany({});
    res.json({ message: "About banner deleted successfully", images: [] });
  } catch (error) {
    console.error("deleteAboutBanner error:", error);
    res.status(500).json({ error: "Failed to delete banner" });
  }
};