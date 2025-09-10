import mongoose, { Schema, Document } from "mongoose";

export interface IImage {
  id: string;
  imageUrl: string;
  publicId: string;
}

export interface IService extends Document {
  images: IImage[];
  title: string;
  description?: string;
}

const serviceSchema = new Schema<IService>(
  {
    images: [
      {
        id: { type: String, required: true },
        imageUrl: { type: String, required: true },
        publicId: { type: String, required: true },
      },
    ],
    title: { type: String, required: true },
    description: { type: String },
  },
  { timestamps: true }
);

// Prevent OverwriteModelError by checking if model exists
const Service = mongoose.models.Service || mongoose.model<IService>("Service", serviceSchema);

export default Service;