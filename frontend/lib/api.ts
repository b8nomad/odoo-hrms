const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  error?: {
    message: string;
    code: string;
    details?: any;
  };
}

export interface SignUpData {
  email: string;
  role: "ADMIN" | "EMPLOYEE";
  firstName: string;
  lastName: string;
  phone?: string;
  jobTitle: string;
  department: string;
  joinDate: string; // ISO date string
}

export interface BootstrapAdminData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  jobTitle: string;
  department: string;
  joinDate: string; // ISO date string
}

export interface SignInData {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: {
    id: string;
    email: string;
    role: "ADMIN" | "EMPLOYEE";
    mustChangePassword?: boolean;
    employee?: {
      id: string;
      employeeCode: string;
      firstName: string;
      lastName: string;
    };
  };
  token: string;
}

export interface SignUpResponse {
  userId: string;
  email: string;
  role: "ADMIN" | "EMPLOYEE";
  employeeCode: string;
  employeeId: string;
  temporaryPassword: string;
}

export interface BootstrapAdminResponse {
  userId: string;
  email: string;
  role: "ADMIN" | "EMPLOYEE";
  employeeCode: string;
}

export interface ChangePasswordData {
  currentPassword: string;
  newPassword: string;
}

export interface VerifyOtpData {
  email: string;
  otp: string;
}

export interface VerifyOtpResponse {
  userId: string;
  email: string;
  verified: boolean;
}

export interface Employee {
  id: string;
  employeeCode: string;
  email: string;
  role: "ADMIN" | "EMPLOYEE";
  name: string;
  firstName: string;
  lastName: string;
  jobTitle: string;
  phone?: string;
  profileImage?: string;
  company?: string;
  department: string;
  manager?: string;
  location?: string;
  dateOfBirth?: string;
  residingAddress?: string;
  nationality?: string;
  personalEmail?: string;
  gender?: string;
  maritalStatus?: string;
  joinDate: string;
  accountNumber?: string;
  bankName?: string;
  ifscCode?: string;
  panNo?: string;
  uanNo?: string;
  empCode: string;
  about?: string;
  skills?: string[];
  jobLove?: string;
  interests?: string;
  monthlyWage?: number;
  yearlyWage?: number;
  workingDaysPerWeek?: number;
  breakTimeHours?: number;
  payroll?: {
    baseSalary: number;
    basicSalary?: number;
    houseRentAllowance?: number;
    standardAllowance?: number;
    performanceBonus?: number;
    leaveTravelAllowance?: number;
    fixedAllowance?: number;
    pfEmployee?: number;
    pfEmployer?: number;
    pfEmployeeAmount?: number;
    pfEmployerAmount?: number;
    professionalTax?: number;
    netSalary: number;
  };
}

export interface EmployeeListItem {
  id: string;
  employeeCode: string;
  name: string;
  firstName: string;
  lastName: string;
  email: string;
  jobTitle: string;
  department: string;
  profileImage?: string;
  status: "present" | "absent" | "leave";
  phone?: string;
}

async function fetchApi<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    credentials: "include", // Include cookies
  });

  const data = await response.json();
  return data;
}

export const api = {
  // Bootstrap first admin account (no auth required)
  bootstrapAdmin: async (
    data: BootstrapAdminData
  ): Promise<ApiResponse<BootstrapAdminResponse>> => {
    return fetchApi<BootstrapAdminResponse>("/auth/bootstrap-admin", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  // Admin creates new employee (requires auth)
  createEmployee: async (
    data: SignUpData
  ): Promise<ApiResponse<SignUpResponse>> => {
    return fetchApi<SignUpResponse>("/auth/create-employee", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  signIn: async (data: SignInData): Promise<ApiResponse<AuthResponse>> => {
    return fetchApi<AuthResponse>("/auth/signin", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  signOut: async (): Promise<ApiResponse> => {
    return fetchApi("/auth/logout", {
      method: "POST",
    });
  },

  changePassword: async (
    data: ChangePasswordData
  ): Promise<ApiResponse<null>> => {
    return fetchApi<null>("/auth/change-password", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  verifyOtp: async (
    data: VerifyOtpData
  ): Promise<ApiResponse<VerifyOtpResponse>> => {
    return fetchApi<VerifyOtpResponse>("/auth/verify-otp", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  resendOtp: async (email: string): Promise<ApiResponse<null>> => {
    return fetchApi<null>("/auth/resend-otp", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
  },

  // Get all employees (Admin only)
  getEmployees: async (): Promise<ApiResponse<EmployeeListItem[]>> => {
    return fetchApi<EmployeeListItem[]>("/employees", {
      method: "GET",
    });
  },

  // Get employee by ID
  getEmployee: async (id: string): Promise<ApiResponse<Employee>> => {
    return fetchApi<Employee>(`/employees/${id}`, {
      method: "GET",
    });
  },

  // Update employee
  updateEmployee: async (
    id: string,
    data: Partial<Employee>
  ): Promise<ApiResponse<Employee>> => {
    return fetchApi<Employee>(`/employees/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  // Update employee payroll
  updateEmployeePayroll: async (
    id: string,
    data: any
  ): Promise<ApiResponse<any>> => {
    return fetchApi<any>(`/employees/${id}/payroll`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },
};
