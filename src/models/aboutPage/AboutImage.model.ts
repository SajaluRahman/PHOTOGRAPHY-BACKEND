import mongoose, { Schema, Document } from "mongoose";

export interface IImage {
  id: string;
  imageUrl: string;
  publicId: string;
}

export interface IAboutImage extends Document {
  images: IImage[];
}

const aboutImageSchema = new Schema<IAboutImage>({
  images: [
    {
      id: { type: String, required: true },
      imageUrl: { type: String, required: true },
      publicId: { type: String, required: true },
    },
  ],
}, { timestamps: true });

export default mongoose.model<IAboutImage>("AboutImage", aboutImageSchema);