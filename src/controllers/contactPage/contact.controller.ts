import express from "express";
import { v4 as uuidv4 } from "uuid";
type Request = express.Request;
type Response = express.Response;
import cloudinary from "../../middleware/cloudinary.js";
import ContactBanner from "../../models/contactPage/contact.model.js";
import type { IImage, IContactBanner } from "../../models/contactPage/contact.model.js";

// Define Multer request type
interface MulterRequest extends Request {
  file?: Express.Multer.File;
}

export const uploadContactBanner = async (req: MulterRequest, res: Response) => {
  try {
    // Check if file is provided
    if (!req.file) {
      return res.status(400).json({ error: "No image file provided" });
    }

    // Ensure only one ContactBanner document
    let banner: IContactBanner | null = await ContactBanner.findOne();
    if (!banner) {
      banner = new ContactBanner({ images: [] });
    }

    // Check if adding a new image exceeds the limit
    if (banner.images.length >= 1) {
      return res.status(400).json({ error: "Only one ContactBanner image allowed" });
    }

    // Upload to Cloudinary
    console.log("Uploading file to Cloudinary:", req.file.originalname);
    const result = await cloudinary.uploader.upload(
      `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`,
      { folder: "contact_banners" }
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

    res.status(201).json({ message: "Contact banner uploaded successfully", banner });
  } catch (error) {
    console.error("uploadContactBanner error:", error);
    res.status(500).json({ error: "Failed to upload banner" });
  }
};

export const getContactBanner = async (req: Request, res: Response) => {
  try {
    const banner = await ContactBanner.findOne();
    if (!banner) {
      return res.status(200).json({ images: [] });
    }
    res.status(200).json(banner.images);
  } catch (error) {
    console.error("getContactBanner error:", error);
    res.status(500).json({ error: "Failed to fetch banner" });
  }
};

export const deleteContactBanner = async (req: Request, res: Response) => {
  try {
    const banner = await ContactBanner.findOne();
    if (!banner) {
      return res.status(404).json({ error: "No ContactBanner found" });
    }

    if (banner.images.length > 0 && banner.images[0]) {
      const publicId = banner.images[0].publicId;
      if (publicId) {
        await cloudinary.uploader.destroy(publicId);
      }
    }

    await ContactBanner.deleteMany({});
    res.status(200).json({ message: "Contact banner deleted successfully", images: [] });
  } catch (error) {
    console.error("deleteContactBanner error:", error);
    res.status(500).json({ error: "Failed to delete banner" });
  }
};