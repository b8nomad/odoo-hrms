import { transporter } from "../index";
import { SM_FROM } from "@src/lib/config";

export async function sendRegistrationEmail({
  email,
  name,
}: {
  email: string;
  name: string;
}) {
  await transporter.sendMail({
    from: SM_FROM,
    to: email,
    subject: "Welcome to Dayflow HRMS",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">Welcome to Dayflow HRMS!</h2>
        <p>Hi ${name},</p>
        <p>Thank you for registering with Dayflow HRMS. We're excited to have you on board!</p>
        <p>Please verify your email address to complete your registration.</p>
        <p>Best regards,<br>The Dayflow Team</p>
      </div>
    `,
  });
}
