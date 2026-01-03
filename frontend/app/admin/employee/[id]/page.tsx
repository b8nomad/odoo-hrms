"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { api } from "@/lib/api";

interface SalaryComponent {
  name: string;
  computationType: "percentage" | "fixed";
  baseField?: string; // For percentage calculations (e.g., "basic" for HRA)
  value: number;
  amount: number;
}

export default function EmployeeProfilePage() {
  const router = useRouter();
  const params = useParams();
  const [user, setUser] = useState<any>(null);
  const [activeTab, setActiveTab] = useState("resume");
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [originalData, setOriginalData] = useState<any>(null);
  
  // Employee data
  const [employeeData, setEmployeeData] = useState({
    name: "",
    loginId: "",
    jobPosition: "",
    email: "",
    mobile: "",
    company: "",
    department: "",
    manager: "",
    location: "",
  });

  // Private Info
  const [privateInfo, setPrivateInfo] = useState({
    dateOfBirth: "",
    residingAddress: "",
    nationality: "",
    personalEmail: "",
    gender: "",
    maritalStatus: "",
    dateOfJoining: "",
  });

  // Security Info
  const [securityInfo, setSecurityInfo] = useState({
    accountNumber: "",
    bankName: "",
    ifscCode: "",
    panNo: "",
    uanNo: "",
    empCode: "",
  });

  // Salary Info
  const [wageType, setWageType] = useState<"monthly" | "yearly">("monthly");
  const [monthlyWage, setMonthlyWage] = useState(0);
  const [yearlyWage, setYearlyWage] = useState(0);
  const [workingDaysPerWeek, setWorkingDaysPerWeek] = useState(5);
  const [breakTimeHours, setBreakTimeHours] = useState(1);

  const [salaryComponents, setSalaryComponents] = useState<SalaryComponent[]>([
    { name: "Basic Salary", computationType: "percentage", value: 50, amount: 0 },
    { name: "House Rent Allowance", computationType: "percentage", baseField: "basic", value: 50, amount: 0 },
    { name: "Standard Allowance", computationType: "fixed", value: 4167, amount: 4167 },
    { name: "Performance Bonus", computationType: "percentage", value: 8.33, amount: 0 },
    { name: "Leave Travel Allowance", computationType: "percentage", value: 8.33, amount: 0 },
    { name: "Fixed Allowance", computationType: "fixed", value: 0, amount: 0 },
  ]);

  const [pfEmployee, setPfEmployee] = useState(12);
  const [pfEmployer, setPfEmployer] = useState(12);
  const [professionalTax, setProfessionalTax] = useState(200);

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (!userData) {
      router.push("/auth/signin");
      return;
    }
    setUser(JSON.parse(userData));
    
    // Fetch employee data
    fetchEmployeeData();
  }, [router, params.id]);

  const fetchEmployeeData = async () => {
    try {
      setLoading(true);
      const response = await api.getEmployee(params.id as string);
      
      if (response.success && response.data) {
        const emp = response.data;
        
        // Set employee data
        setEmployeeData({
          name: emp.name,
          loginId: emp.employeeCode,
          jobPosition: emp.jobTitle,
          email: emp.email,
          mobile: emp.phone || "",
          company: emp.company || "",
          department: emp.department,
          manager: emp.manager || "",
          location: emp.location || "",
        });

        // Set private info
        setPrivateInfo({
          dateOfBirth: emp.dateOfBirth ? emp.dateOfBirth.split("T")[0] : "",
          residingAddress: emp.residingAddress || "",
          nationality: emp.nationality || "",
          personalEmail: emp.personalEmail || "",
          gender: emp.gender || "",
          maritalStatus: emp.maritalStatus || "",
          dateOfJoining: emp.joinDate ? emp.joinDate.split("T")[0] : "",
        });

        // Set security info
        setSecurityInfo({
          accountNumber: emp.accountNumber || "",
          bankName: emp.bankName || "",
          ifscCode: emp.ifscCode || "",
          panNo: emp.panNo || "",
          uanNo: emp.uanNo || "",
          empCode: emp.empCode,
        });

        // Set salary info
        if (emp.monthlyWage) {
          setMonthlyWage(emp.monthlyWage);
          setYearlyWage(emp.yearlyWage || emp.monthlyWage * 12);
        }
        if (emp.workingDaysPerWeek) setWorkingDaysPerWeek(emp.workingDaysPerWeek);
        if (emp.breakTimeHours) setBreakTimeHours(emp.breakTimeHours);

        // Set payroll info if exists
        if (emp.payroll) {
          setPfEmployee(emp.payroll.pfEmployee || 12);
          setPfEmployer(emp.payroll.pfEmployer || 12);
          setProfessionalTax(emp.payroll.professionalTax || 200);
        }
        
        // Save original data for cancel functionality
        setOriginalData({
          employeeData: {
            name: emp.name,
            loginId: emp.employeeCode,
            jobPosition: emp.jobTitle,
            email: emp.email,
            mobile: emp.phone || "",
            company: emp.company || "",
            department: emp.department,
            manager: emp.manager || "",
            location: emp.location || "",
          },
          privateInfo: {
            dateOfBirth: emp.dateOfBirth ? emp.dateOfBirth.split("T")[0] : "",
            residingAddress: emp.residingAddress || "",
            nationality: emp.nationality || "",
            personalEmail: emp.personalEmail || "",
            gender: emp.gender || "",
            maritalStatus: emp.maritalStatus || "",
            dateOfJoining: emp.joinDate ? emp.joinDate.split("T")[0] : "",
          },
          securityInfo: {
            accountNumber: emp.accountNumber || "",
            bankName: emp.bankName || "",
            ifscCode: emp.ifscCode || "",
            panNo: emp.panNo || "",
            uanNo: emp.uanNo || "",
            empCode: emp.empCode,
          },
          monthlyWage: emp.monthlyWage || 0,
          yearlyWage: emp.yearlyWage || (emp.monthlyWage ? emp.monthlyWage * 12 : 0),
          workingDaysPerWeek: emp.workingDaysPerWeek || 5,
          breakTimeHours: emp.breakTimeHours || 1,
          pfEmployee: emp.payroll?.pfEmployee || 12,
          pfEmployer: emp.payroll?.pfEmployer || 12,
          professionalTax: emp.payroll?.professionalTax || 200,
        });
      }
    } catch (error) {
      console.error("Error fetching employee:", error);
    } finally {
      setLoading(false);
    }
  };

  // Calculate salary components
  useEffect(() => {
    calculateSalaryComponents();
  }, [monthlyWage, yearlyWage, wageType]);

  const calculateSalaryComponents = () => {
    const wage = wageType === "monthly" ? monthlyWage : monthlyWage;
    const updatedComponents = [...salaryComponents];
    
    // Calculate Basic Salary
    const basicIndex = updatedComponents.findIndex(c => c.name === "Basic Salary");
    if (basicIndex !== -1) {
      updatedComponents[basicIndex].amount = (wage * updatedComponents[basicIndex].value) / 100;
    }
    
    const basicAmount = updatedComponents[basicIndex]?.amount || 0;
    
    // Calculate HRA (50% of Basic)
    const hraIndex = updatedComponents.findIndex(c => c.name === "House Rent Allowance");
    if (hraIndex !== -1) {
      updatedComponents[hraIndex].amount = (basicAmount * updatedComponents[hraIndex].value) / 100;
    }
    
    // Standard Allowance (fixed)
    const standardIndex = updatedComponents.findIndex(c => c.name === "Standard Allowance");
    if (standardIndex !== -1) {
      updatedComponents[standardIndex].amount = updatedComponents[standardIndex].value;
    }
    
    // Performance Bonus (% of wage)
    const bonusIndex = updatedComponents.findIndex(c => c.name === "Performance Bonus");
    if (bonusIndex !== -1) {
      updatedComponents[bonusIndex].amount = (wage * updatedComponents[bonusIndex].value) / 100;
    }
    
    // Leave Travel Allowance (% of wage)
    const ltaIndex = updatedComponents.findIndex(c => c.name === "Leave Travel Allowance");
    if (ltaIndex !== -1) {
      updatedComponents[ltaIndex].amount = (wage * updatedComponents[ltaIndex].value) / 100;
    }
    
    // Calculate total of all components except Fixed Allowance
    const totalOtherComponents = updatedComponents
      .filter(c => c.name !== "Fixed Allowance")
      .reduce((sum, c) => sum + c.amount, 0);
    
    // Fixed Allowance = Wage - Total of all other components
    const fixedIndex = updatedComponents.findIndex(c => c.name === "Fixed Allowance");
    if (fixedIndex !== -1) {
      updatedComponents[fixedIndex].amount = Math.max(0, wage - totalOtherComponents);
      updatedComponents[fixedIndex].value = updatedComponents[fixedIndex].amount;
    }
    
    setSalaryComponents(updatedComponents);
  };

  const handleWageChange = (value: number, type: "monthly" | "yearly") => {
    if (type === "monthly") {
      setMonthlyWage(value);
      setYearlyWage(value * 12);
    } else {
      setYearlyWage(value);
      setMonthlyWage(value / 12);
    }
  };

  const handleSaveEmployee = async () => {
    try {
      setSaving(true);
      
      // Update employee basic info
      await api.updateEmployee(params.id as string, {
        firstName: employeeData.name.split(" ")[0],
        lastName: employeeData.name.split(" ").slice(1).join(" ") || "",
        phone: employeeData.mobile,
        jobTitle: employeeData.jobPosition,
        department: employeeData.department,
        company: employeeData.company,
        manager: employeeData.manager,
        location: employeeData.location,
        dateOfBirth: privateInfo.dateOfBirth,
        residingAddress: privateInfo.residingAddress,
        nationality: privateInfo.nationality,
        personalEmail: privateInfo.personalEmail,
        gender: privateInfo.gender,
        maritalStatus: privateInfo.maritalStatus,
        accountNumber: securityInfo.accountNumber,
        bankName: securityInfo.bankName,
        ifscCode: securityInfo.ifscCode,
        panNo: securityInfo.panNo,
        uanNo: securityInfo.uanNo,
        monthlyWage,
        yearlyWage,
        workingDaysPerWeek,
        breakTimeHours,
      } as any);

      // Update payroll
      await api.updateEmployeePayroll(params.id as string, {
        baseSalary: monthlyWage,
        netSalary: totalSalary,
        basicSalary: salaryComponents.find(c => c.name === "Basic Salary")?.amount,
        houseRentAllowance: salaryComponents.find(c => c.name === "House Rent Allowance")?.amount,
        standardAllowance: salaryComponents.find(c => c.name === "Standard Allowance")?.amount,
        performanceBonus: salaryComponents.find(c => c.name === "Performance Bonus")?.amount,
        leaveTravelAllowance: salaryComponents.find(c => c.name === "Leave Travel Allowance")?.amount,
        fixedAllowance: salaryComponents.find(c => c.name === "Fixed Allowance")?.amount,
        pfEmployee,
        pfEmployer,
        pfEmployeeAmount,
        pfEmployerAmount,
        professionalTax,
      });

      // Update original data to reflect saved changes
      setOriginalData({
        employeeData: {...employeeData},
        privateInfo: {...privateInfo},
        securityInfo: {...securityInfo},
        monthlyWage,
        yearlyWage,
        workingDaysPerWeek,
        breakTimeHours,
        pfEmployee,
        pfEmployer,
        professionalTax,
      });

      setIsEditing(false);
      alert("Employee updated successfully!");
    } catch (error) {
      console.error("Error saving employee:", error);
      alert("Failed to save employee");
    } finally {
      setSaving(false);
    }
  };

  const handleCancelEdit = () => {
    if (originalData) {
      setEmployeeData(originalData.employeeData);
      setPrivateInfo(originalData.privateInfo);
      setSecurityInfo(originalData.securityInfo);
      setMonthlyWage(originalData.monthlyWage);
      setYearlyWage(originalData.yearlyWage);
      setWorkingDaysPerWeek(originalData.workingDaysPerWeek);
      setBreakTimeHours(originalData.breakTimeHours);
      setPfEmployee(originalData.pfEmployee);
      setPfEmployer(originalData.pfEmployer);
      setProfessionalTax(originalData.professionalTax);
    }
    setIsEditing(false);
  };

  const totalSalary = salaryComponents.reduce((sum, comp) => sum + comp.amount, 0);
  const basicSalary = salaryComponents.find(c => c.name === "Basic Salary")?.amount || 0;
  const pfEmployeeAmount = (basicSalary * pfEmployee) / 100;
  const pfEmployerAmount = (basicSalary * pfEmployer) / 100;

  const handleLogout = async () => {
    try {
      await api.signOut();
      localStorage.removeItem("user");
      localStorage.removeItem("token");
      router.push("/auth/signin");
    } catch (error) {
      console.error("logout error:", error);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white">
      {loading ? (
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-xl">Loading...</div>
        </div>
      ) : (
        <div className="container mx-auto px-4 py-4">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center space-x-8">
            <button
              onClick={() => router.push("/admin")}
              className="text-2xl font-bold hover:text-gray-300"
            >
              COMPANY LOGO
            </button>
            
            <div className="flex space-x-1">
              <button
                onClick={() => router.push("/admin")}
                className="px-4 py-2 bg-gray-800 text-gray-400 hover:bg-gray-700"
              >
                Employees
              </button>
              <button className="px-4 py-2 bg-gray-800 text-gray-400 hover:bg-gray-700">
                Attendance
              </button>
              <button className="px-4 py-2 bg-gray-800 text-gray-400 hover:bg-gray-700">
                Time Off
              </button>
            </div>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger className="focus:outline-none">
              <div className="flex items-center space-x-2 cursor-pointer">
                <div className="relative">
                  <div className="w-10 h-10 rounded-full bg-red-500 flex items-center justify-center" />
                </div>
                <div className="w-10 h-10 rounded-full bg-blue-400 flex items-center justify-center" />
              </div>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="bg-gray-800 border-gray-700">
              <DropdownMenuItem
                onClick={handleLogout}
                className="text-white cursor-pointer hover:bg-gray-700"
              >
                Log Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Profile Header */}
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-6 mb-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold">My Profile</h2>
            {user?.role === "ADMIN" && (
              <div className="flex gap-2">
                {isEditing ? (
                  <>
                    <Button
                      onClick={handleSaveEmployee}
                      disabled={saving}
                      className="bg-green-600 hover:bg-green-700 text-white"
                    >
                      {saving ? "Saving..." : "Save Changes"}
                    </Button>
                    <Button
                      onClick={handleCancelEdit}
                      disabled={saving}
                      className="bg-gray-700 hover:bg-gray-600 text-white"
                    >
                      Cancel
                    </Button>
                  </>
                ) : (
                  <Button
                    onClick={() => setIsEditing(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    Edit Profile
                  </Button>
                )}
              </div>
            )}
          </div>
          
          <div className="grid grid-cols-2 gap-8">
            <div className="flex items-start space-x-4">
              <div className="relative">
                <div className="w-24 h-24 rounded-full bg-pink-200 flex items-center justify-center">
                  <span className="text-4xl text-gray-700">✏️</span>
                </div>
              </div>
              
              <div className="flex-1 space-y-2">
                {isEditing ? (
                  <Input
                    value={employeeData.name}
                    onChange={(e) => setEmployeeData({...employeeData, name: e.target.value})}
                    className="text-2xl font-semibold bg-gray-800 border-gray-700 text-white"
                  />
                ) : (
                  <h3 className="text-2xl font-semibold">{employeeData.name}</h3>
                )}
                <div className="space-y-1 text-sm text-gray-400">
                  <p>Login ID: {employeeData.loginId}</p>
                  {isEditing ? (
                    <div>
                      <Label className="text-gray-400 text-xs">Job Position</Label>
                      <Input
                        value={employeeData.jobPosition}
                        onChange={(e) => setEmployeeData({...employeeData, jobPosition: e.target.value})}
                        className="bg-gray-800 border-gray-700 text-white text-sm mt-1"
                      />
                    </div>
                  ) : (
                    <p>Job Position: {employeeData.jobPosition}</p>
                  )}
                  <p>Email: {employeeData.email}</p>
                  {isEditing ? (
                    <div>
                      <Label className="text-gray-400 text-xs">Mobile</Label>
                      <Input
                        value={employeeData.mobile}
                        onChange={(e) => setEmployeeData({...employeeData, mobile: e.target.value})}
                        className="bg-gray-800 border-gray-700 text-white text-sm mt-1"
                      />
                    </div>
                  ) : (
                    <p>Mobile: {employeeData.mobile}</p>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-400 mb-1">Company</p>
                {isEditing ? (
                  <Input
                    value={employeeData.company}
                    onChange={(e) => setEmployeeData({...employeeData, company: e.target.value})}
                    className="bg-gray-800 border-gray-700 text-white text-sm"
                  />
                ) : (
                  <p>{employeeData.company}</p>
                )}
              </div>
              <div>
                <p className="text-gray-400 mb-1">Department</p>
                {isEditing ? (
                  <Input
                    value={employeeData.department}
                    onChange={(e) => setEmployeeData({...employeeData, department: e.target.value})}
                    className="bg-gray-800 border-gray-700 text-white text-sm"
                  />
                ) : (
                  <p>{employeeData.department}</p>
                )}
              </div>
              <div>
                <p className="text-gray-400 mb-1">Manager</p>
                {isEditing ? (
                  <Input
                    value={employeeData.manager}
                    onChange={(e) => setEmployeeData({...employeeData, manager: e.target.value})}
                    className="bg-gray-800 border-gray-700 text-white text-sm"
                  />
                ) : (
                  <p>{employeeData.manager}</p>
                )}
              </div>
              <div>
                <p className="text-gray-400 mb-1">Location</p>
                {isEditing ? (
                  <Input
                    value={employeeData.location}
                    onChange={(e) => setEmployeeData({...employeeData, location: e.target.value})}
                    className="bg-gray-800 border-gray-700 text-white text-sm"
                  />
                ) : (
                  <p>{employeeData.location}</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex space-x-1 mb-6 border-b border-gray-800">
          <button
            onClick={() => setActiveTab("resume")}
            className={`px-6 py-2 ${
              activeTab === "resume"
                ? "bg-white text-black"
                : "bg-gray-800 text-gray-400 hover:bg-gray-700"
            }`}
          >
            Resume
          </button>
          <button
            onClick={() => setActiveTab("private")}
            className={`px-6 py-2 ${
              activeTab === "private"
                ? "bg-white text-black"
                : "bg-gray-800 text-gray-400 hover:bg-gray-700"
            }`}
          >
            Private Info
          </button>
          <button
            onClick={() => setActiveTab("salary")}
            className={`px-6 py-2 ${
              activeTab === "salary"
                ? "bg-white text-black"
                : "bg-gray-800 text-gray-400 hover:bg-gray-700"
            }`}
          >
            Salary Info
          </button>
          <button
            onClick={() => setActiveTab("security")}
            className={`px-6 py-2 ${
              activeTab === "security"
                ? "bg-white text-black"
                : "bg-gray-800 text-gray-400 hover:bg-gray-700"
            }`}
          >
            Security
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === "resume" && (
          <div className="grid grid-cols-2 gap-6">
            <Card className="bg-gray-900 border-gray-800">
              <CardContent className="p-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold">About</h3>
                  <button className="text-gray-400 hover:text-white">✏️</button>
                </div>
                <p className="text-sm text-gray-400">
                  Lorem Ipsum is simply dummy text of the printing and typesetting industry...
                </p>
              </CardContent>
            </Card>

            <Card className="bg-gray-900 border-gray-800">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold mb-4">Skills</h3>
                <Button className="w-full bg-gray-800 hover:bg-gray-700">+ Add Skills</Button>
              </CardContent>
            </Card>

            <Card className="bg-gray-900 border-gray-800 col-span-2">
              <CardContent className="p-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold">What I love about my job</h3>
                  <button className="text-gray-400 hover:text-white">✏️</button>
                </div>
                <p className="text-sm text-gray-400">
                  Lorem Ipsum is simply dummy text of the printing and typesetting industry...
                </p>
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === "private" && (
          <Card className="bg-gray-900 border-gray-800">
            <CardContent className="p-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <Label className="text-gray-400">Date of Birth</Label>
                  <Input
                    type="date"
                    value={privateInfo.dateOfBirth}
                    onChange={(e) => setPrivateInfo({...privateInfo, dateOfBirth: e.target.value})}
                    className="bg-gray-800 border-gray-700 text-white"
                    disabled={!isEditing}
                  />
                </div>
                <div>
                  <Label className="text-gray-400">Residing Address</Label>
                  <Input
                    value={privateInfo.residingAddress}
                    onChange={(e) => setPrivateInfo({...privateInfo, residingAddress: e.target.value})}
                    className="bg-gray-800 border-gray-700 text-white"
                    disabled={!isEditing}
                  />
                </div>
                <div>
                  <Label className="text-gray-400">Nationality</Label>
                  <Input
                    value={privateInfo.nationality}
                    onChange={(e) => setPrivateInfo({...privateInfo, nationality: e.target.value})}
                    className="bg-gray-800 border-gray-700 text-white"
                    disabled={!isEditing}
                  />
                </div>
                <div>
                  <Label className="text-gray-400">Personal Email</Label>
                  <Input
                    value={privateInfo.personalEmail}
                    onChange={(e) => setPrivateInfo({...privateInfo, personalEmail: e.target.value})}
                    className="bg-gray-800 border-gray-700 text-white"
                    disabled={!isEditing}
                  />
                </div>
                <div>
                  <Label className="text-gray-400">Gender</Label>
                  <Input
                    value={privateInfo.gender}
                    onChange={(e) => setPrivateInfo({...privateInfo, gender: e.target.value})}
                    className="bg-gray-800 border-gray-700 text-white"
                    disabled={!isEditing}
                  />
                </div>
                <div>
                  <Label className="text-gray-400">Marital Status</Label>
                  <Input
                    value={privateInfo.maritalStatus}
                    onChange={(e) => setPrivateInfo({...privateInfo, maritalStatus: e.target.value})}
                    className="bg-gray-800 border-gray-700 text-white"
                    disabled={!isEditing}
                  />
                </div>
                <div className="col-span-2">
                  <Label className="text-gray-400">Date of Joining</Label>
                  <Input
                    type="date"
                    value={privateInfo.dateOfJoining}
                    disabled
                    className="bg-gray-800 border-gray-700 text-white"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {activeTab === "salary" && (
          <div className="space-y-6">
            {/* Wage Information */}
            <Card className="bg-gray-900 border-gray-800">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold mb-6">Wage Information</h3>
                
                <div className="grid grid-cols-3 gap-6 mb-6">
                  <div>
                    <Label className="text-gray-400 mb-2">Month Wage</Label>
                    <div className="flex items-center space-x-2">
                      <Input
                        type="number"
                        value={monthlyWage}
                        onChange={(e) => handleWageChange(Number(e.target.value), "monthly")}
                        className="bg-gray-800 border-gray-700 text-white"
                        disabled={!isEditing}
                      />
                      <span className="text-gray-400">/ Month</span>
                    </div>
                  </div>
                  
                  <div>
                    <Label className="text-gray-400 mb-2">Yearly Wage</Label>
                    <div className="flex items-center space-x-2">
                      <Input
                        type="number"
                        value={yearlyWage}
                        onChange={(e) => handleWageChange(Number(e.target.value), "yearly")}
                        className="bg-gray-800 border-gray-700 text-white"
                        disabled={!isEditing}
                      />
                      <span className="text-gray-400">/ Yearly</span>
                    </div>
                  </div>

                  <div>
                    <Label className="text-gray-400 mb-2">No. of working days in a week</Label>
                    <Input
                      type="number"
                      value={workingDaysPerWeek}
                      onChange={(e) => setWorkingDaysPerWeek(Number(e.target.value))}
                      className="bg-gray-800 border-gray-700 text-white"
                      disabled={!isEditing}
                    />
                  </div>
                </div>

                <div>
                  <Label className="text-gray-400 mb-2">Break Time (hours)</Label>
                  <Input
                    type="number"
                    value={breakTimeHours}
                    onChange={(e) => setBreakTimeHours(Number(e.target.value))}
                    className="bg-gray-800 border-gray-700 text-white max-w-xs"
                    disabled={!isEditing}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Salary Components */}
            <Card className="bg-gray-900 border-gray-800">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold mb-6">Salary Components</h3>
                
                <div className="space-y-4">
                  {salaryComponents.map((component, index) => (
                    <div key={component.name} className="grid grid-cols-3 gap-4 items-center">
                      <div>
                        <Label className="text-gray-400 text-sm">{component.name}</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Input
                          type="number"
                          value={component.value}
                          onChange={(e) => {
                            const updated = [...salaryComponents];
                            updated[index].value = Number(e.target.value);
                            setSalaryComponents(updated);
                            calculateSalaryComponents();
                          }}
                          className="bg-gray-800 border-gray-700 text-white"
                          disabled={component.name === "Fixed Allowance"}
                        />
                        <span className="text-gray-400 text-sm min-w-[80px]">
                          {component.computationType === "percentage" ? "%" : "₹ / month"}
                        </span>
                        {component.baseField && (
                          <span className="text-gray-400 text-xs">
                            of {component.baseField}
                          </span>
                        )}
                      </div>
                      <div className="text-right">
                        <span className="text-white font-semibold">
                          ₹ {component.amount.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-6 pt-6 border-t border-gray-700">
                  <div className="grid grid-cols-3 gap-4 items-center font-semibold">
                    <div className="text-gray-400">Total Salary</div>
                    <div></div>
                    <div className="text-right text-xl text-white">
                      ₹ {totalSalary.toFixed(2)}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* PF Contribution */}
            <Card className="bg-gray-900 border-gray-800">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold mb-6">Provident Fund (PF) Contribution</h3>
                <p className="text-sm text-gray-400 mb-4">PF is calculated based on the basic salary</p>
                
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <Label className="text-gray-400 mb-2">Employee PF</Label>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex items-center space-x-2">
                        <Input
                          type="number"
                          value={pfEmployee}
                          onChange={(e) => setPfEmployee(Number(e.target.value))}
                          className="bg-gray-800 border-gray-700 text-white"
                        />
                        <span className="text-gray-400">%</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Input
                          value={pfEmployeeAmount.toFixed(2)}
                          readOnly
                          className="bg-gray-800 border-gray-700 text-white"
                        />
                        <span className="text-gray-400">₹</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <Label className="text-gray-400 mb-2">Employer PF</Label>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex items-center space-x-2">
                        <Input
                          type="number"
                          value={pfEmployer}
                          onChange={(e) => setPfEmployer(Number(e.target.value))}
                          className="bg-gray-800 border-gray-700 text-white"
                        />
                        <span className="text-gray-400">%</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Input
                          value={pfEmployerAmount.toFixed(2)}
                          readOnly
                          className="bg-gray-800 border-gray-700 text-white"
                        />
                        <span className="text-gray-400">₹</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Tax Deductions */}
            <Card className="bg-gray-900 border-gray-800">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold mb-6">Tax Deductions</h3>
                
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <Label className="text-gray-400 mb-2">Professional Tax</Label>
                    <div className="flex items-center space-x-2">
                      <Input
                        type="number"
                        value={professionalTax}
                        onChange={(e) => setProfessionalTax(Number(e.target.value))}
                        className="bg-gray-800 border-gray-700 text-white"
                      />
                      <span className="text-gray-400">₹ / month</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      Professional Tax deducted from the Gross Salary
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === "security" && (
          <Card className="bg-gray-900 border-gray-800">
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold mb-6">Bank Details</h3>
              
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <Label className="text-gray-400">Account Number</Label>
                  <Input
                    value={securityInfo.accountNumber}
                    onChange={(e) => setSecurityInfo({...securityInfo, accountNumber: e.target.value})}
                    className="bg-gray-800 border-gray-700 text-white"
                    disabled={!isEditing}
                  />
                </div>
                <div>
                  <Label className="text-gray-400">Bank Name</Label>
                  <Input
                    value={securityInfo.bankName}
                    onChange={(e) => setSecurityInfo({...securityInfo, bankName: e.target.value})}
                    className="bg-gray-800 border-gray-700 text-white"
                    disabled={!isEditing}
                  />
                </div>
                <div>
                  <Label className="text-gray-400">IFSC Code</Label>
                  <Input
                    value={securityInfo.ifscCode}
                    onChange={(e) => setSecurityInfo({...securityInfo, ifscCode: e.target.value})}
                    className="bg-gray-800 border-gray-700 text-white"
                    disabled={!isEditing}
                  />
                </div>
                <div>
                  <Label className="text-gray-400">PAN No</Label>
                  <Input
                    value={securityInfo.panNo}
                    onChange={(e) => setSecurityInfo({...securityInfo, panNo: e.target.value})}
                    className="bg-gray-800 border-gray-700 text-white"
                    disabled={!isEditing}
                  />
                </div>
                <div>
                  <Label className="text-gray-400">UAN NO</Label>
                  <Input
                    value={securityInfo.uanNo}
                    onChange={(e) => setSecurityInfo({...securityInfo, uanNo: e.target.value})}
                    className="bg-gray-800 border-gray-700 text-white"
                    disabled={!isEditing}
                  />
                </div>
                <div>
                  <Label className="text-gray-400">Emp Code</Label>
                  <Input
                    value={securityInfo.empCode}
                    disabled
                    className="bg-gray-800 border-gray-700 text-white"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
      )}
    </div>
  );
}
