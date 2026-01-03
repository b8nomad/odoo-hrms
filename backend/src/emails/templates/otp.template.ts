import { transporter } from "../index";
import { SM_FROM, OTP_EXPIRY_MINUTES } from "@src/lib/config";

export const sendOtpEmail = async ({
  email,
  otp,
  name,
}: {
  email: string;
  otp: string;
  name?: string;
}) => {
  const sent = await transporter.sendMail({
    from: SM_FROM,
    to: email,
    subject: "Your Email Verification Code - Dayflow HRMS",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #333;">Email Verification</h2>
        <p>Hi ${name || "there"},</p>
        <p>Thank you for registering with Dayflow HRMS. Please use the following code to verify your email address:</p>
        <div style="background-color: #f5f5f5; padding: 20px; text-align: center; margin: 20px 0; border-radius: 5px;">
          <h1 style="color: #333; font-size: 32px; letter-spacing: 5px; margin: 0;">${otp}</h1>
        </div>
        <p style="color: #666; font-size: 14px;">This code will expire in ${OTP_EXPIRY_MINUTES} minutes.</p>
        <p style="color: #666; font-size: 14px;">If you didn't request this code, please ignore this email.</p>
        <p>Best regards,<br>The Dayflow Team</p>
      </div>
    `,
  });

  return sent.accepted.length > 0;
};
