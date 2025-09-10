// src/index.ts
import express from "express";
import dotenv from "dotenv";
import cors from "cors";

import authRoutes from "./Routes/auth/auth.routes.js";
import bannerRoutes from "./Routes/homePage/banner.routes.js";
import aboutRoutes from "./Routes/homePage/about.routes.js";
import serviceRoutes from "./Routes/homePage/service.routes.js";
import meetRoutes from "./Routes/homePage/meet.routes.js";
import reviewRoutes from "./Routes/homePage/review.routes.js";
import aboutBannerRoutes from "./Routes/aboutPage/aboutBanner.routes.js";
import aboutImageRoutes from "./Routes/aboutPage/aboutImage.routes.js";
import galleryBannerRoutes from "./Routes/galleryPage/galleryBanner.routes.js";
import galleryCategoryRoutes from "./Routes/galleryPage/galleryCategory.routes.js";
import galleryImageRoutes from "./Routes/galleryPage/galleryImage.routes.js";
import contactRoutes from "./Routes/contactPage/contact.routes.js";

dotenv.config();
const app = express();

app.use(
  cors({
  
  })
);

app.use(express.json());

// ✅ Root route to check API status
app.get("/", (req: express.Request, res: express.Response) => {
  res.send("✅ API is working!");
});

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/home-banner", bannerRoutes);
app.use("/api/home-about", aboutRoutes);
app.use("/api/home-service", serviceRoutes);
app.use("/api/home-meet", meetRoutes);
app.use("/api/home-review", reviewRoutes);
app.use("/api/about/banner", aboutBannerRoutes);
app.use("/api/about/image", aboutImageRoutes);
app.use("/api/contact/banner", contactRoutes);
app.use("/api/gallery/banner", galleryBannerRoutes);
app.use("/api/gallery/category", galleryCategoryRoutes);
app.use("/api/gallery/images", galleryImageRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});

export default app;