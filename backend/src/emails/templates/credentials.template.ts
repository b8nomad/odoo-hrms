import { transporter } from "../index";
import { SM_FROM } from "@lib/config";

interface CredentialsEmailOptions {
  email: string;
  name: string;
  employeeCode: string;
  temporaryPassword: string;
  loginUrl?: string;
}

export async function sendCredentialsEmail({
  email,
  name,
  employeeCode,
  temporaryPassword,
  loginUrl = "http://localhost:3000/auth/signin",
}: CredentialsEmailOptions): Promise<void> {
  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #4F46E5; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background-color: #f9fafb; padding: 30px; border: 1px solid #e5e7eb; }
          .credentials-box { background-color: white; border: 2px solid #4F46E5; border-radius: 8px; padding: 20px; margin: 20px 0; }
          .credential-row { margin: 10px 0; padding: 10px; background-color: #f3f4f6; border-radius: 4px; }
          .credential-label { font-weight: bold; color: #4F46E5; }
          .credential-value { font-family: monospace; font-size: 16px; color: #1f2937; }
          .warning { background-color: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin: 20px 0; }
          .button { display: inline-block; background-color: #4F46E5; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Welcome to Odoo HRMS</h1>
          </div>
          <div class="content">
            <h2>Hello ${name},</h2>
            <p>Your employee account has been successfully created! Below are your login credentials:</p>
            
            <div class="credentials-box">
              <div class="credential-row">
                <div class="credential-label">Employee ID:</div>
                <div class="credential-value">${employeeCode}</div>
              </div>
              <div class="credential-row">
                <div class="credential-label">Email:</div>
                <div class="credential-value">${email}</div>
              </div>
              <div class="credential-row">
                <div class="credential-label">Temporary Password:</div>
                <div class="credential-value">${temporaryPassword}</div>
              </div>
            </div>

            <div class="warning">
              <strong>⚠️ Important Security Notice:</strong>
              <ul>
                <li>This is a temporary password. You will be required to change it on your first login.</li>
                <li>Please keep these credentials secure and do not share them with anyone.</li>
                <li>Change your password immediately after logging in.</li>
              </ul>
            </div>

            <div style="text-align: center;">
              <a href="${loginUrl}" class="button">Login Now</a>
            </div>

            <p>If you have any questions or need assistance, please contact your HR administrator.</p>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} Odoo HRMS. All rights reserved.</p>
            <p>This is an automated message, please do not reply to this email.</p>
          </div>
        </div>
      </body>
    </html>
  `;

  const text = `
Welcome to Odoo HRMS

Hello ${name},

Your employee account has been successfully created!

Login Credentials:
- Employee ID: ${employeeCode}
- Email: ${email}
- Temporary Password: ${temporaryPassword}

IMPORTANT SECURITY NOTICE:
- This is a temporary password. You will be required to change it on your first login.
- Please keep these credentials secure and do not share them with anyone.
- Change your password immediately after logging in.

Login URL: ${loginUrl}

If you have any questions or need assistance, please contact your HR administrator.

© ${new Date().getFullYear()} Odoo HRMS. All rights reserved.
  `;

  await transporter.sendMail({
    from: SM_FROM,
    to: email,
    subject: "Welcome to Odoo HRMS - Your Login Credentials",
    text,
    html,
  });
}
