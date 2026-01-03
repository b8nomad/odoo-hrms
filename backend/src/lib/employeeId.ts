import prisma from "./db";

const COMPANY_CODE = process.env.COMPANY_CODE || "OI"; // Odoo India

/**
 * Generates employee code in format: OIJODO20220001
 * OI = Company Code (Odoo India)
 * JODO = First 2 letters of first name + first 2 letters of last name
 * 2022 = Year of joining
 * 0001 = Serial number for that year
 */
export async function generateEmployeeCode(
  firstName: string,
  lastName: string,
  joinDate: Date
): Promise<{ employeeCode: string; serialNumber: number; joinYear: number }> {
  // Get first 2 letters of first and last name (uppercase)
  const firstNamePart = firstName.substring(0, 2).toUpperCase();
  const lastNamePart = lastName.substring(0, 2).toUpperCase();
  const namePart = firstNamePart + lastNamePart;

  // Get year of joining
  const joinYear = joinDate.getFullYear();

  // Get the next serial number for this year
  const lastEmployee = await prisma.employee.findFirst({
    where: { joinYear },
    orderBy: { serialNumber: "desc" },
    select: { serialNumber: true },
  });

  const serialNumber = (lastEmployee?.serialNumber || 0) + 1;

  // Format serial number with leading zeros (4 digits)
  const serialPart = serialNumber.toString().padStart(4, "0");

  // Construct employee code: COMPANY_CODE + NAME_PART + YEAR + SERIAL
  const employeeCode = `${COMPANY_CODE}${namePart}${joinYear}${serialPart}`;

  return {
    employeeCode,
    serialNumber,
    joinYear,
  };
}

/**
 * Validates if an employee code follows the correct format
 */
export function validateEmployeeCodeFormat(code: string): boolean {
  // Format: OIJODO20220001 (2 + 4 + 4 + 4 = 14 characters)
  const regex = /^[A-Z]{2}[A-Z]{4}\d{4}\d{4}$/;
  return regex.test(code);
}
