import mongoose, { Schema, Document } from "mongoose";

export interface IGalleryCategory extends Document {
  name: string;
}

const galleryCategorySchema = new Schema<IGalleryCategory>(
  {
    name: { type: String, required: true },
  },
  { timestamps: true }
);

export default mongoose.model<IGalleryCategory>("GalleryCategory", galleryCategorySchema);
