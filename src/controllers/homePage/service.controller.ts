import express from "express";
import { v4 as uuidv4 } from "uuid";
type Request = express.Request;
type Response = express.Response;
import Service from "../../models/HomePage/Service.model.js";
import type { IService, IImage } from "../../models/HomePage/Service.model.js";
import cloudinary from "../../middleware/cloudinary.js";
import { Model } from "mongoose";

// Define Multer request type
interface MulterRequest extends Request {
  file?: Express.Multer.File;
}

export const addService = async (req: MulterRequest, res: Response) => {
  try {
    // Check if adding a new service exceeds the limit
    const count = await (Service as Model<IService>).countDocuments();
    if (count >= 6) {
      return res.status(400).json({ error: "Maximum 6 services allowed" });
    }

    const { title, description } = req.body;
    if (!title) return res.status(400).json({ error: "Title is required" });

    // Check if file is provided
    if (!req.file) {
      return res.status(400).json({ error: "No image file provided" });
    }

    // Upload to Cloudinary
    const result = await cloudinary.uploader.upload(
      `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`,
      { folder: "services" }
    );

    // Create a new service with one image
    const service = new Service({
      images: [{ id: uuidv4(), imageUrl: result.secure_url, publicId: result.public_id }],
      title,
      description,
    });
    await service.save();
    res.status(201).json(service);
  } catch (error) {
    res.status(500).json({ error: "Failed to add service", details: error instanceof Error ? error.message : "Unknown error" });
  }
};

export const getServices = async (req: Request, res: Response) => {
  try {
    const services = await (Service as Model<IService>).find().sort({ createdAt: -1 });
    res.status(200).json(services);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch services", details: error instanceof Error ? error.message : "Unknown error" });
  }
};

export const deleteService = async (req: Request, res: Response) => {
  try {
    const { id } = req.params; // Expecting the service _id
    const service = await (Service as Model<IService>).findByIdAndDelete(id);
    if (!service) {
      return res.status(404).json({ error: "Service not found" });
    }

    // Delete from Cloudinary
    if (service.images.length > 0 && service.images[0]) {
      const publicId = service.images[0].publicId;
      if (publicId) {
        await cloudinary.uploader.destroy(publicId);
      }
    }

    res.status(200).json({ message: "Service deleted" });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete service", details: error instanceof Error ? error.message : "Unknown error" });
  }
};