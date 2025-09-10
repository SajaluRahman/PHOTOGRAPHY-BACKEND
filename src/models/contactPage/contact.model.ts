import mongoose, { Schema, Document } from "mongoose";

export interface IImage {
  id: string;
  imageUrl: string;
  publicId: string;
}

export interface IContactBanner extends Document {
  images: IImage[];
}

const contactBannerSchema = new Schema<IContactBanner>({
  images: [
    {
      id: { type: String, required: true },
      imageUrl: { type: String, required: true },
      publicId: { type: String, required: true },
    },
  ],
}, { timestamps: true });

export default mongoose.model<IContactBanner>("ContactBanner", contactBannerSchema);