import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import { errorHandler } from "./middleware/error";
import authRoutes from "./routes/auth";

const app = express();

app.use(cookieParser());
app.use(cors());
app.use(express.json());

// Routes
app.use("/api", authRoutes);

// Error handler (must be last)
app.use(errorHandler);

const PORT = 4000;
app.listen(PORT, () => {
  console.log(`Server running at PORT: ${PORT}`);
});

export default app;