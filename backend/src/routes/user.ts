import { catchAsync } from "@src/lib/catchAsync";
import prisma from "@src/lib/db";
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
  ValidationError,
} from "@src/lib/error";
import { Router } from "express";

import { ok } from "@src/lib/response";

const router = Router();
 