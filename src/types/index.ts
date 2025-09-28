export interface User {
  _id: string;
  name: string;
  registerNumber: string;
  email: string;
  phone: string;
  department: string;
  year: string;
  resume?: string;
  portfolio?: string;
  linkedin?: string;
  github?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Admin {
  _id: string;
  username: string;
  role: 'admin' | 'staff' | 'rep';
  createdAt: string;
}

export interface Department {
  _id: string;
  name: string;
  fullName: string;
  createdAt: string;
}

export interface SemesterData {
  semester: number;
  subjects: Array<{
    name: string;
    credits: number;
    grade: string;
  }>;
  cgpa: number;
  sgpa: number;
}

export interface AuthContextType {
  user: User | null;
  admin: Admin | null;
  token: string | null;
  role: 'student' | 'admin' | 'staff' | 'rep' | null;
  login: (email: string, password: string, userType: 'student' | 'admin') => Promise<void>;
  logout: () => void;
  loading: boolean;
}

export interface LoginFormData {
  registerNumber: string;
  password: string;
}

export interface RegisterFormData {
  name: string;
  registerNumber: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  department: string;
  year: string;
  otp: string;
}

export interface AdminLoginFormData {
  username: string;
  password: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface NavigationProps {
  navigation: any;
  route: any;
}


