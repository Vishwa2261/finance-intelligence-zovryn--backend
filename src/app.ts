import express, { Request, Response } from "express";
import cors from "cors";
import dotenv from "dotenv";

import routes from "./routes";
import { errorHandler } from "./middleware/error.middleware";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// Health check
app.get("/", (_req: Request, res: Response) => {
  res.json({ success: true, message: "Zovryn Finance API running 🚀" });
});

// All routes
app.use("/api/v1", routes);

// 404 fallback
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found`,
  });
});

// Global error handler — must be last
app.use(errorHandler);

export default app;