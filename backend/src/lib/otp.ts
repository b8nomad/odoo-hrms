import prisma from "@src/lib/db";
import { OTP_EXPIRY_MINUTES, OTP_LENGTH } from "@src/lib/config";

/**
 * Generate a random OTP code
 */
export function generateOtp(): string {
  const digits = "0123456789";
  let otp = "";
  for (let i = 0; i < OTP_LENGTH; i++) {
    otp += digits[Math.floor(Math.random() * 10)];
  }
  return otp;
}

/**
 * Create and save an OTP for a user
 */
export async function createOtp(userId: string): Promise<string> {
  // Invalidate any existing unused OTPs for this user
  await prisma.otp.updateMany({
    where: {
      userId,
      used: false,
    },
    data: {
      used: true,
    },
  });

  // Generate new OTP
  const code = generateOtp();
  const expiresAt = new Date();
  expiresAt.setMinutes(expiresAt.getMinutes() + OTP_EXPIRY_MINUTES);

  // Save OTP to database
  await prisma.otp.create({
    data: {
      userId,
      code,
      expiresAt,
    },
  });

  return code;
}

/**
 * Verify an OTP code for a user
 */
export async function verifyOtp(
  userId: string,
  code: string
): Promise<boolean> {
  const otp = await prisma.otp.findFirst({
    where: {
      userId,
      code,
      used: false,
      expiresAt: {
        gte: new Date(), // Not expired
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  if (!otp) {
    return false;
  }

  // Mark OTP as used
  await prisma.otp.update({
    where: {
      id: otp.id,
    },
    data: {
      used: true,
    },
  });

  return true;
}

/**
 * Clean up expired OTPs (can be run as a cron job)
 */
export async function cleanupExpiredOtps(): Promise<number> {
  const result = await prisma.otp.deleteMany({
    where: {
      OR: [
        {
          expiresAt: {
            lt: new Date(),
          },
        },
        {
          used: true,
          createdAt: {
            lt: new Date(Date.now() - 24 * 60 * 60 * 1000), // Older than 24 hours
          },
        },
      ],
    },
  });

  return result.count;
}

