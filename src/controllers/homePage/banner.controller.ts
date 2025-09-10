import express from "express";
import { v4 as uuidv4 } from "uuid";
type Request = express.Request;
type Response = express.Response;
import cloudinary from "../../middleware/cloudinary.js";
import Banner from "../../models/HomePage/Banner.model.js";
import type { IImage, IBanner } from "../../models/HomePage/Banner.model.js";
import { Model } from "mongoose";

interface MulterRequest extends Request {
  file?: Express.Multer.File;
}

export const addBanner = async (req: MulterRequest, res: Response) => {
  try {
    let banner: IBanner = await (Banner as Model<IBanner>).findOne() ?? new Banner({ images: [] });

    if (banner.images.length >= 4) {
      return res.status(400).json({ error: "Maximum 4 banner images allowed" });
    }

    if (!req.file) {
      return res.status(400).json({ error: "No image file provided" });
    }

    console.log("Uploading file to Cloudinary:", req.file.originalname);
    const result = await cloudinary.uploader.upload(
      `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`,
      { folder: "banners" }
    );

    if (!result.public_id) {
      throw new Error("Cloudinary upload failed: No publicId returned");
    }

    const image: IImage = {
      id: uuidv4(),
      imageUrl: result.secure_url,
      publicId: result.public_id,
    };
    banner.images.push(image);
    console.log("Saving to MongoDB:", image);
    await banner.save();

    res.status(201).json(banner);
  } catch (error) {
    console.error("addBanner error:", error);
    res.status(500).json({
      error: "Failed to add banner image",
      details: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

export const getBanners = async (req: Request, res: Response) => {
  try {
    const banner: IBanner | null = await (Banner as Model<IBanner>).findOne();
    if (!banner) {
      return res.status(200).json({ images: [] });
    }
    res.status(200).json(banner.images);
  } catch (error) {
    console.error("getBanners error:", error);
    res.status(500).json({
      error: "Failed to retrieve banner images",
      details: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

export const deleteBanner = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const banner: IBanner | null = await (Banner as Model<IBanner>).findOne();
    if (!banner) {
      return res.status(404).json({ error: "No banner document found" });
    }

    const index = banner.images.findIndex((image: IImage) => image.id === id);
    if (index === -1) {
      return res.status(404).json({ error: "Image not found in banner" });
    }

    const image = banner.images[index];
    if (image?.publicId) {
      await cloudinary.uploader.destroy(image.publicId);
    }

    banner.images.splice(index, 1);
    await banner.save();
    res.status(200).json({ message: "Banner image deleted", images: banner.images });
  } catch (error) {
    console.error("deleteBanner error:", error);
    res.status(500).json({
      error: "Failed to delete banner image",
      details: error instanceof Error ? error.message : "Unknown error",
    });
  }
};