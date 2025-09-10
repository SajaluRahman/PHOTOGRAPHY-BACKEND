import mongoose, { Schema, Document } from "mongoose";

export interface IImage {
  id: string;
  imageUrl: string;
  publicId: string;
}

export interface IBanner extends Document {
  images: IImage[];
}

const bannerSchema = new Schema<IBanner>({
  images: {
    type: [
      {
        id: { type: String, required: true },
        imageUrl: { type: String, required: true },
        publicId: { type: String, required: true },
      },
    ],
    default: [],
  },
}, { timestamps: true });

export default mongoose.models.Banner || mongoose.model<IBanner>("Banner", bannerSchema);