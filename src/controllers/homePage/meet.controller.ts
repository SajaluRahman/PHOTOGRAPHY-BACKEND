import express from "express";
import { v4 as uuidv4 } from "uuid";
type Request = express.Request;
type Response = express.Response;
import MeetPhotography from "../../models/HomePage/MeetPhotography.model.js";
import type { IImage, IMeetPhotography } from "../../models/HomePage/MeetPhotography.model.js";
import cloudinary from "../../middleware/cloudinary.js";
import { Model } from "mongoose";

// Define Multer request type
interface MulterRequest extends Request {
  file?: Express.Multer.File;
}

export const addMeetPhotography = async (req: MulterRequest, res: Response) => {
  try {
    // Ensure only one MeetPhotography document
    let meet: IMeetPhotography = await (MeetPhotography as Model<IMeetPhotography>).findOne() ?? new MeetPhotography({ images: [] });

    // Check if adding a new image exceeds the limit
    if (meet.images.length >= 1) {
      return res.status(400).json({ error: "Only one MeetPhotography image allowed" });
    }

    // Check if file is provided
    if (!req.file) {
      return res.status(400).json({ error: "No image file provided" });
    }

    // Upload to Cloudinary
    const result = await cloudinary.uploader.upload(
      `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`,
      { folder: "meet-photography" }
    );

    // Add the new image
    const image = {
      id: uuidv4(),
      imageUrl: result.secure_url,
      publicId: result.public_id,
    };
    meet.images.push(image);
    await meet.save();
    res.status(201).json(meet);
  } catch (error) {
    res.status(500).json({ error: "Failed to add MeetPhotography", details: error instanceof Error ? error.message : "Unknown error" });
  }
};

export const getMeetPhotography = async (req: Request, res: Response) => {
  try {
    const meet = await (MeetPhotography as Model<IMeetPhotography>).findOne();
    if (!meet) {
      return res.status(404).json({ images: [] });
    }
    res.status(200).json(meet.images);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch MeetPhotography", details: error instanceof Error ? error.message : "Unknown error" });
  }
};

export const deleteMeetPhotography = async (req: Request, res: Response) => {
  try {
    const { id } = req.params; // Expecting the image ID
    const meet = await (MeetPhotography as Model<IMeetPhotography>).findOne();
    if (!meet) {
      return res.status(404).json({ error: "No MeetPhotography document found" });
    }

    const index = meet.images.findIndex((image: IImage) => image.id === id);
    if (index === -1) {
      return res.status(404).json({ error: "Image not found in MeetPhotography" });
    }

    // Delete from Cloudinary
    const image = meet.images[index];
    if (image?.publicId) {
      await cloudinary.uploader.destroy(image.publicId);
    }

    // Remove from database
    meet.images.splice(index, 1);
    await meet.save();

    res.status(200).json({ message: "MeetPhotography image deleted", images: meet.images });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete MeetPhotography", details: error instanceof Error ? error.message : "Unknown error" });
  }
};