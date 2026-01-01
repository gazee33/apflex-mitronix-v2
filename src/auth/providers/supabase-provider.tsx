import { PropsWithChildren, useEffect, useState } from 'react';
import { AuthContext } from '@/auth/context/auth-context';
import * as authHelper from '@/auth/lib/helpers';
import {
  AuthModel,
  RegisterOnBoardPayload,
  RegisterOnBoardResponse,
  RequestOtpResponse,
  UserModel,
  VerifyOtpPayload,
  VerifyOtpResponse,
} from '@/auth/lib/models';
import { BackendAuthAdapter } from '../adapters/backend-adapter';

// Define the Supabase Auth Provider
export function AuthProvider({ children }: PropsWithChildren) {
  const [loading, setLoading] = useState(true);
  const [auth, setAuth] = useState<AuthModel | undefined>(authHelper.getAuth());
  const [currentUser, setCurrentUser] = useState<UserModel | undefined>();
  const [isAdmin, setIsAdmin] = useState(false);

  // Check if user is admin
  useEffect(() => {
    setIsAdmin(Boolean((currentUser as any)?.is_admin));
  }, [currentUser]);

  const verify = async () => {
    if (auth) {
      try {
        const user = await getUser();
        setCurrentUser(user || undefined);
      } catch {
        saveAuth(undefined);
        setCurrentUser(undefined);
      }
    }
  };

  const saveAuth = (auth: AuthModel | undefined) => {
    setAuth(auth);
    if (auth) {
      authHelper.setAuth(auth);
    } else {
      authHelper.removeAuth();
    }
  };

  // Deprecated in OTP flow; kept for API compatibility
  const login = async (_email: string, _password: string) => {
    throw new Error('Email/password login is deprecated. Use OTP flow.');
  };

  const register = async (
    _email: string,
    _password: string,
    _password_confirmation: string,
    _firstName?: string,
    _lastName?: string,
  ) => {
    throw new Error('Email/password registration is deprecated. Use OTP flow.');
  };

  const requestPasswordReset = async (_email: string) => {
    throw new Error('Password reset is not supported in OTP flow.');
  };

  const resetPassword = async (
    _password: string,
    _password_confirmation: string,
  ) => {
    throw new Error('Password reset is not supported in OTP flow.');
  };

  const resendVerificationEmail = async (_email: string) => {
    throw new Error('Email verification is not supported in OTP flow.');
  };

  const getUser = async () => {
    return currentUser || null;
  };

  const updateProfile = async (userData: Partial<UserModel>) => {
    const merged = { ...currentUser, ...userData } as UserModel;
    setCurrentUser(merged);
    return merged;
  };

  const logout = () => {
    saveAuth(undefined);
    setCurrentUser(undefined);
  };

  // Backend OTP flow methods
  const requestOtp = async (phone: string): Promise<RequestOtpResponse> => {
    const res = await BackendAuthAdapter.requestOtp(phone);
    return res;
  };

  const verifyOtp = async (
    payload: VerifyOtpPayload,
  ): Promise<VerifyOtpResponse> => {
    const res = await BackendAuthAdapter.verifyOtp(payload);
    if (res.status) {
      const token = (res.data as any)?.token;
      if (token) {
        saveAuth({ access_token: token });
      }
      if (res.data) {
        setCurrentUser(res.data as UserModel);
      }
    }
    return res;
  };

  const registerOnBoard = async (
    payload: RegisterOnBoardPayload,
  ): Promise<RegisterOnBoardResponse> => {
    const res = await BackendAuthAdapter.registerOnBoard(payload);
    const token = res.data?.token;
    if (token) {
      saveAuth({ access_token: token });
    }
    return res;
  };

  return (
    <AuthContext.Provider
      value={{
        loading,
        setLoading,
        auth,
        saveAuth,
        user: currentUser,
        setUser: setCurrentUser,
        login,
        register,
        requestPasswordReset,
        resetPassword,
        resendVerificationEmail,
        requestOtp,
        verifyOtp,
        registerOnBoard,
        getUser,
        updateProfile,
        logout,
        verify,
        isAdmin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
