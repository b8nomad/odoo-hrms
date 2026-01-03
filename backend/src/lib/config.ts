export const JWT_SECRET = process.env.JWT_SECRET || "JWT_SECRET";

// Company configuration
export const COMPANY_CODE = process.env.COMPANY_CODE || "OI";

// Email configuration
export const SM_HOST = process.env.SM_HOST || "smtp.gmail.com";
export const SM_PORT = parseInt(process.env.SM_PORT || "587");
export const SM_USER = process.env.SM_USER || "";
export const SM_PASS = process.env.SM_PASS || "";
export const SM_FROM = process.env.SM_FROM || "Dayflow HRMS <noreply@dayflow.com>";

// OTP configuration
export const OTP_EXPIRY_MINUTES = parseInt(process.env.OTP_EXPIRY_MINUTES || "10");
export const OTP_LENGTH = parseInt(process.env.OTP_LENGTH || "6");