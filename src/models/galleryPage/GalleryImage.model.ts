import mongoose, { Schema, Document, Types } from "mongoose";

export interface IImage {
  id: string;
  imageUrl: string;
  publicId: string;
  highlight: boolean;
}

export interface IGalleryImage extends Document {
  categoryId: Types.ObjectId;
  images: IImage[];
}

const galleryImageSchema = new Schema<IGalleryImage>({
  categoryId: { type: Schema.Types.ObjectId, ref: "GalleryCategory", required: true },
  images: [
    {
      id: { type: String, required: true },
      imageUrl: { type: String, required: true },
      publicId: { type: String, required: true },
      highlight: { type: Boolean, default: false },
    },
  ],
}, { timestamps: true });

// Prevent model overwrite by checking if the model is already compiled
export default mongoose.models.GalleryImage || mongoose.model<IGalleryImage>("GalleryImage", galleryImageSchema);