import { transporter } from "../index";
import { SM_FROM } from "@src/lib/config";

export async function sendSignInEmail({
  email,
  name,
  timestamp,
  ipAddress,
}: {
  email: string;
  name: string;
  timestamp: string;
  ipAddress?: string;
}) {
  await transporter.sendMail({
    from: SM_FROM,
    to: email,
    subject: "New Sign In - Dayflow HRMS",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">New Sign In Detected</h2>
        <p>Hi ${name},</p>
        <p>We noticed a new sign in to your Dayflow HRMS account.</p>
        <p><strong>Time:</strong> ${timestamp}</p>
        ${ipAddress ? `<p><strong>IP Address:</strong> ${ipAddress}</p>` : ""}
        <p>If this wasn't you, please secure your account immediately.</p>
        <p>Best regards,<br>The Dayflow Team</p>
      </div>
    `,
  });
}

