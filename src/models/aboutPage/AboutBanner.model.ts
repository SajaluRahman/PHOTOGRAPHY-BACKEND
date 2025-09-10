import mongoose, { Schema, Document } from "mongoose";

export interface IImage {
  id: string;
  imageUrl: string;
  publicId: string;
}

export interface IAboutBanner extends Document {
  images: IImage[];
}

const aboutBannerSchema = new Schema<IAboutBanner>({
  images: [
    {
      id: { type: String, required: true },
      imageUrl: { type: String, required: true },
      publicId: { type: String, required: true },
    },
  ],
}, { timestamps: true });

export default mongoose.model<IAboutBanner>("AboutBanner", aboutBannerSchema);