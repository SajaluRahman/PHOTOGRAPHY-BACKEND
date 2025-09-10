import mongoose, { Schema, Document } from "mongoose";

export interface IImage {
  id: string;
  imageUrl: string;
  publicId: string;
}

export interface IMeetPhotography extends Document {
  images: IImage[];
}

const meetSchema = new Schema<IMeetPhotography>(
  {
    images: [
      {
        id: { type: String, required: true },
        imageUrl: { type: String, required: true },
        publicId: { type: String, required: true },
      },
    ],
  },
  { timestamps: true }
);

// Prevent OverwriteModelError by checking if model exists
const MeetPhotography = mongoose.models.MeetPhotography || mongoose.model<IMeetPhotography>("MeetPhotography", meetSchema);

export default MeetPhotography;