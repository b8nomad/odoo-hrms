import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import { errorHandler } from "./middleware/error";
import authRoutes from "./routes/auth";
import employeeRoutes from "./routes/employee";
import attendanceRoutes from "./routes/attendance";
import leavesRoutes from "./routes/leaves";

const app = express();

app.use(cookieParser());
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
  })
);
app.use(express.json());

// Routes
app.use("/api", authRoutes);
app.use("/api", employeeRoutes);
app.use("/api", attendanceRoutes);
app.use("/api", leavesRoutes);

// Error handler (must be last)
app.use(errorHandler);

const PORT = 4000;
app.listen(PORT, () => {
  console.log(`Server running at PORT: ${PORT}`);
});

export default app;