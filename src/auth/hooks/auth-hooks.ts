import { useAuth } from '@/auth/context/auth-context';
import {
  RegisterOnBoardPayload,
  RegisterOnBoardResponse,
  RequestOtpResponse,
  UserModel,
  VerifyOtpPayload,
  VerifyOtpResponse,
} from '@/auth/lib/models';
import { useMutation } from '@tanstack/react-query';
import { BackendAuthAdapter } from '../adapters/backend-adapter';

export function useRequestOtp() {
  return useMutation<RequestOtpResponse, Error, string>({
    mutationFn: (phone) => BackendAuthAdapter.requestOtp(phone),
  });
}

export function useVerifyOtp() {
  const { saveAuth, setUser } = useAuth();
  return useMutation<VerifyOtpResponse, Error, VerifyOtpPayload>({
    mutationFn: (payload) => BackendAuthAdapter.verifyOtp(payload),
    onSuccess: (res) => {
      if (res.status) {
        const token = (res.data as any)?.token;
        if (token) saveAuth({ access_token: token });
        if (res.data) setUser(res.data as UserModel);
      }
    },
  });
}

export function useRegisterOnBoard() {
  const { saveAuth } = useAuth();
  return useMutation<RegisterOnBoardResponse, Error, RegisterOnBoardPayload>({
    mutationFn: (payload) => BackendAuthAdapter.registerOnBoard(payload),
    onSuccess: (res) => {
      const token = res.data?.token;
      if (token) saveAuth({ access_token: token });
    },
  });
}
