import {
  RegisterOnBoardPayload,
  RegisterOnBoardResponse,
  RequestOtpPayload,
  RequestOtpResponse,
  VerifyOtpPayload,
  VerifyOtpResponse,
} from '@/auth/lib/models';
import { http } from '@/services/http';

export const BackendAuthAdapter = {
  async requestOtp(phone_number: string): Promise<RequestOtpResponse> {
    const payload: RequestOtpPayload = { phone_number };
    return await http.post<RequestOtpResponse>('/auth/request-otp', payload);
  },

  async verifyOtp(payload: VerifyOtpPayload): Promise<VerifyOtpResponse> {
    return await http.post<VerifyOtpResponse>('/auth/verify-otp', payload);
  },

  async registerOnBoard(
    payload: RegisterOnBoardPayload,
  ): Promise<RegisterOnBoardResponse> {
    return await http.post<RegisterOnBoardResponse>(
      '/auth/register/on-board',
      payload,
    );
  },
};
