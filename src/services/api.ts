import axios, { AxiosInstance, AxiosResponse } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ApiResponse, User, Admin, Department, SemesterData } from '../types';

// Configure base URL - you'll need to update this with your actual server URL
const BASE_URL = 'http://localhost:10000/api'; // Change this to your server URL

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: BASE_URL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors() {
    // Request interceptor to add auth token
    this.api.interceptors.request.use(
      async (config) => {
        const token = await AsyncStorage.getItem('token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor for error handling
    this.api.interceptors.response.use(
      (response: AxiosResponse) => response,
      async (error) => {
        if (error.response?.status === 401) {
          // Token expired or invalid
          await AsyncStorage.multiRemove(['token', 'user', 'admin', 'role']);
        }
        return Promise.reject(error);
      }
    );
  }

  // Auth endpoints
  async studentLogin(registerNumber: string, password: string): Promise<{ token: string; user: User }> {
    const response = await this.api.post('/auth/student/login', {
      registerNumber,
      password,
    });
    return response.data;
  }

  async adminLogin(username: string, password: string): Promise<{ token: string; admin: Admin }> {
    const response = await this.api.post('/auth/admin/login', {
      username,
      password,
    });
    return response.data;
  }

  async studentRegister(data: any): Promise<ApiResponse> {
    const response = await this.api.post('/auth/student/register', data);
    return response.data;
  }

  async sendOTP(email: string, purpose: string): Promise<ApiResponse> {
    const response = await this.api.post('/auth/otp/send', { email, purpose });
    return response.data;
  }

  async verifyOTP(email: string, purpose: string, code: string): Promise<ApiResponse> {
    const response = await this.api.post('/auth/otp/verify', { email, purpose, code });
    return response.data;
  }

  async forgotPassword(email: string): Promise<ApiResponse> {
    const response = await this.api.post('/auth/forgot-password', { email });
    return response.data;
  }

  // Student endpoints
  async getStudentProfile(): Promise<User> {
    const response = await this.api.get('/students/profile');
    return response.data;
  }

  async updateStudentProfile(data: Partial<User>): Promise<User> {
    const response = await this.api.put('/students/profile', data);
    return response.data;
  }

  async getStudentSemesters(): Promise<SemesterData[]> {
    const response = await this.api.get('/students/semesters');
    return response.data;
  }

  async updateStudentSemesters(data: SemesterData[]): Promise<SemesterData[]> {
    const response = await this.api.put('/students/semesters', { semesters: data });
    return response.data;
  }

  async updateStudentResume(resume: string): Promise<User> {
    const response = await this.api.put('/students/resume', { resume });
    return response.data;
  }

  // Admin endpoints
  async getDepartments(): Promise<Department[]> {
    const response = await this.api.get('/admin/departments');
    return response.data;
  }

  async getStudents(filters?: { year?: string; department?: string; search?: string }): Promise<User[]> {
    const response = await this.api.get('/admin/students', { params: filters });
    return response.data;
  }

  async getStudentById(id: string): Promise<User> {
    const response = await this.api.get(`/admin/students/${id}`);
    return response.data;
  }

  async deleteStudent(id: string): Promise<ApiResponse> {
    const response = await this.api.delete(`/admin/students/${id}`);
    return response.data;
  }

  async getReps(): Promise<Admin[]> {
    const response = await this.api.get('/admin/reps');
    return response.data;
  }

  async getStaff(): Promise<Admin[]> {
    const response = await this.api.get('/admin/staff');
    return response.data;
  }

  // Public endpoints
  async getPublicDepartments(): Promise<Department[]> {
    const response = await this.api.get('/public/departments');
    return response.data;
  }
}

export default new ApiService();


