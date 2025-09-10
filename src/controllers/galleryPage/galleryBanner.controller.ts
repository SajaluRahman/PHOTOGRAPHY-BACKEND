import express from "express";
import { v4 as uuidv4 } from "uuid";
type Request = express.Request;
type Response = express.Response;
import cloudinary from "../../middleware/cloudinary.js";
import GalleryBanner from "../../models/galleryPage/GalleryBanner.model.js";
import type { IImage, IGalleryBanner } from "../../models/galleryPage/GalleryBanner.model.js";

// Define Multer request type
interface MulterRequest extends Request {
  file?: Express.Multer.File;
}

export const addBanner = async (req: MulterRequest, res: Response) => {
  try {
    // Check if file is provided
    if (!req.file) {
      return res.status(400).json({ error: "No image file provided" });
    }

    // Ensure only one GalleryBanner document
    let banner: IGalleryBanner | null = await GalleryBanner.findOne();
    if (!banner) {
      banner = new GalleryBanner({ images: [] });
    }

    // Check if adding a new image exceeds the limit
    if (banner.images.length >= 1) {
      return res.status(400).json({ error: "Only one GalleryBanner image allowed" });
    }

    // Upload to Cloudinary
    console.log("Uploading file to Cloudinary:", req.file.originalname);
    const result = await cloudinary.uploader.upload(
      `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`,
      { folder: "gallery_banners" }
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

    res.status(201).json({ message: "Gallery banner uploaded successfully", banner });
  } catch (error) {
    console.error("addBanner error:", error);
    res.status(500).json({ error: "Failed to upload banner", details: error instanceof Error ? error.message : "Unknown error" });
  }
};

export const getBanner = async (req: Request, res: Response) => {
  try {
    const banner = await GalleryBanner.findOne();
    if (!banner) {
      return res.status(200).json({ images: [] });
    }
    res.status(200).json(banner.images);
  } catch (error) {
    console.error("getBanner error:", error);
    res.status(500).json({ error: "Failed to fetch banner", details: error instanceof Error ? error.message : "Unknown error" });
  }
};

export const deleteBanner = async (req: Request, res: Response) => {
  try {
    const banner = await GalleryBanner.findOne();
    if (!banner) {
      return res.status(404).json({ error: "No GalleryBanner found" });
    }

    if (banner.images.length > 0 && banner.images[0]) {
      const publicId = banner.images[0].publicId;
      if (publicId) {
        await cloudinary.uploader.destroy(publicId);
      }
    }

    await GalleryBanner.deleteMany({});
    res.status(200).json({ message: "Gallery banner deleted successfully", images: [] });
  } catch (error) {
    console.error("deleteBanner error:", error);
    res.status(500).json({ error: "Failed to delete banner", details: error instanceof Error ? error.message : "Unknown error" });
  }
};