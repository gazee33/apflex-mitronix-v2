import { createContext, useContext } from 'react';
import {
  AuthModel,
  RegisterOnBoardPayload,
  RegisterOnBoardResponse,
  RequestOtpResponse,
  UserModel,
  VerifyOtpPayload,
  VerifyOtpResponse,
} from '@/auth/lib/models';

// Create AuthContext with types
export const AuthContext = createContext<{
  loading: boolean;
  setLoading: React.Dispatch<React.SetStateAction<boolean>>;
  auth?: AuthModel;
  saveAuth: (auth: AuthModel | undefined) => void;
  user?: UserModel;
  setUser: React.Dispatch<React.SetStateAction<UserModel | undefined>>;
  // Legacy email/password methods (deprecated in OTP flow)
  login: (email: string, password: string) => Promise<void>;
  register: (
    email: string,
    password: string,
    password_confirmation: string,
    firstName?: string,
    lastName?: string,
  ) => Promise<void>;
  requestPasswordReset: (email: string) => Promise<void>;
  resetPassword: (
    password: string,
    password_confirmation: string,
  ) => Promise<void>;
  resendVerificationEmail: (email: string) => Promise<void>;
  // Backend OTP flow methods
  requestOtp: (phone: string) => Promise<RequestOtpResponse>;
  verifyOtp: (payload: VerifyOtpPayload) => Promise<VerifyOtpResponse>;
  registerOnBoard: (
    payload: RegisterOnBoardPayload,
  ) => Promise<RegisterOnBoardResponse>;
  getUser: () => Promise<UserModel | null>;
  updateProfile: (userData: Partial<UserModel>) => Promise<UserModel>;
  logout: () => void;
  verify: () => Promise<void>;
  isAdmin: boolean;
}>({
  loading: false,
  setLoading: () => {},
  saveAuth: () => {},
  setUser: () => {},

  login: async () => {},
  register: async () => {},
  requestPasswordReset: async () => {},
  resetPassword: async () => {},
  resendVerificationEmail: async () => {},
  requestOtp: async () => ({ status: false, errNum: 'E000', msg: '' }),
  verifyOtp: async () => ({ status: false, errNum: 'E000', msg: '' }),
  registerOnBoard: async () => ({ status: false, errNum: 'E000', message: '' }),
  getUser: async () => null,
  updateProfile: async () => ({}) as UserModel,
  logout: () => {},
  verify: async () => {},
  isAdmin: false,
});

// Hook definition
export function useAuth() {
  return useContext(AuthContext);
}
