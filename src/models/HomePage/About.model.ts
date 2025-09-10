import mongoose, { Schema, Document } from "mongoose";

export interface IImage {
  id: string;
  imageUrl: string;
  publicId: string;
}

export interface IAbout extends Document {
  images: IImage[];
}

const aboutSchema = new Schema<IAbout>(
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

// Check if model is already compiled to avoid redefinition
const About = mongoose.models.About || mongoose.model<IAbout>("About", aboutSchema);

export default About;