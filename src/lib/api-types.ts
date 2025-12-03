export interface User {
  id: string;
  phoneNumber: string;
  email: string;
  fullName: string;
  role: string;
  permissions: string[];
}
export interface LoginResponse {
  data: {
    accessToken: string;
    expiresIn: number;
    sessionId: string;
    user: User;
  };
  message: string;
}
