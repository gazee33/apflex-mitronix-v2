import { useEffect, useState } from 'react';
import {
  useRegisterOnBoard,
  useRequestOtp,
  useVerifyOtp,
} from '@/auth/hooks/auth-hooks';
import { VerifyOtpPayload } from '@/auth/lib/models';
import { AlertCircle, Check, LoaderCircleIcon } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Alert, AlertIcon, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';

export function SignInPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [step, setStep] = useState<'phone' | 'otp' | 'register'>('phone');
  const [phone, setPhone] = useState<string>('');
  const { mutateAsync: requestOtp } = useRequestOtp();
  const { mutateAsync: verifyOtp } = useVerifyOtp();
  const { mutateAsync: registerOnBoard } = useRegisterOnBoard();

  // Check for success message from password reset or error messages
  useEffect(() => {
    const pwdReset = searchParams.get('pwd_reset');
    const errorParam = searchParams.get('error');
    const errorDescription = searchParams.get('error_description');

    if (pwdReset === 'success') {
      setSuccessMessage(
        'Your password has been successfully reset. You can now sign in with your new password.',
      );
    }

    if (errorParam) {
      switch (errorParam) {
        case 'auth_callback_failed':
          setError(
            errorDescription || 'Authentication failed. Please try again.',
          );
          break;
        case 'auth_callback_error':
          setError(
            errorDescription ||
              'An error occurred during authentication. Please try again.',
          );
          break;
        case 'auth_token_error':
          setError(
            errorDescription ||
              'Failed to set authentication session. Please try again.',
          );
          break;
        default:
          setError(
            errorDescription || 'Authentication error. Please try again.',
          );
          break;
      }
    }
  }, [searchParams]);

  const phoneForm = useForm<{ phone: string }>({
    defaultValues: { phone: '' },
  });

  const otpForm = useForm<{ otp: string; email?: string }>({
    defaultValues: { otp: '', email: '' },
  });

  async function submitPhone(values: { phone: string }) {
    try {
      setIsProcessing(true);
      setError(null);
      const res = await requestOtp(values.phone);
      if (!res.status) {
        setError(res.msg || 'Failed to request OTP');
        return;
      }
      setPhone(values.phone);
      setSuccessMessage('OTP sent. Please check your phone.');
      setStep('otp');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to request OTP');
    } finally {
      setIsProcessing(false);
    }
  }

  async function submitOtp(values: { otp: string; email?: string }) {
    try {
      setIsProcessing(true);
      setError(null);
      const payload: VerifyOtpPayload = {
        phone_number: phone,
        otp: values.otp,
      };
      const res = await verifyOtp(payload);
      if (res.status) {
        const nextPath = searchParams.get('next') || '/';
        navigate(nextPath);
        return;
      }
      if (!res.status && res.errNum === 'E422') {
        // user not exist, proceed to register onboard
        setStep('register');
        setSuccessMessage('User not found. Please provide email to register.');
        return;
      }
      setError(res.msg || 'Verification failed');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verification failed');
    } finally {
      setIsProcessing(false);
    }
  }

  async function submitRegister(values: { email?: string }) {
    try {
      setIsProcessing(true);
      setError(null);
      if (!values.email || !values.email.trim()) {
        setError('Email is required to register');
        return;
      }
      const res = await registerOnBoard({
        phone_number: phone,
        email: values.email,
      });
      if (res.status) {
        setSuccessMessage('Registration started. Re-enter OTP to verify.');
        setStep('otp');
        return;
      }
      setError(res.message || 'Registration failed');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setIsProcessing(false);
    }
  }

  return (
    <>
      {!!error && (
        <Alert
          variant="destructive"
          appearance="light"
          onClose={() => setError(null)}
        >
          <AlertIcon>
            <AlertCircle />
          </AlertIcon>
          <AlertTitle>{error}</AlertTitle>
        </Alert>
      )}

      {!!successMessage && (
        <Alert appearance="light" onClose={() => setSuccessMessage(null)}>
          <AlertIcon>
            <Check />
          </AlertIcon>
          <AlertTitle>{successMessage}</AlertTitle>
        </Alert>
      )}

      {step === 'phone' && (
        <Form {...phoneForm}>
          <form
            onSubmit={phoneForm.handleSubmit(submitPhone)}
            className="block w-full space-y-5"
          >
            <div className="text-center space-y-1 pb-3">
              <h1 className="text-2xl font-semibold tracking-tight">Sign In</h1>
              <p className="text-sm text-muted-foreground">
                Enter your phone to get OTP.
              </p>
            </div>
            <FormField
              control={phoneForm.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Phone Number</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. +9665XXXXXXX" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full" disabled={isProcessing}>
              {isProcessing ? (
                <span className="flex items-center gap-2">
                  <LoaderCircleIcon className="h-4 w-4 animate-spin" /> Sending
                  OTP...
                </span>
              ) : (
                'Request OTP'
              )}
            </Button>
          </form>
        </Form>
      )}

      {step === 'otp' && (
        <Form {...otpForm}>
          <form
            onSubmit={otpForm.handleSubmit(submitOtp)}
            className="block w-full space-y-5"
          >
            <div className="text-center space-y-1 pb-3">
              <h1 className="text-2xl font-semibold tracking-tight">
                Verify OTP
              </h1>
              <p className="text-sm text-muted-foreground">
                Enter the OTP sent to {phone}.
              </p>
            </div>
            <FormField
              control={otpForm.control}
              name="otp"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>OTP</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter OTP" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full" disabled={isProcessing}>
              {isProcessing ? (
                <span className="flex items-center gap-2">
                  <LoaderCircleIcon className="h-4 w-4 animate-spin" />{' '}
                  Verifying...
                </span>
              ) : (
                'Verify'
              )}
            </Button>
            <div className="text-center text-sm text-muted-foreground">
              <button
                type="button"
                className="font-semibold hover:text-primary"
                onClick={() => setStep('phone')}
              >
                Resend OTP
              </button>
            </div>
          </form>
        </Form>
      )}

      {step === 'register' && (
        <Form {...otpForm}>
          <form
            onSubmit={otpForm.handleSubmit(submitRegister)}
            className="block w-full space-y-5"
          >
            <div className="text-center space-y-1 pb-3">
              <h1 className="text-2xl font-semibold tracking-tight">
                Complete Registration
              </h1>
              <p className="text-sm text-muted-foreground">
                Provide your email to create an account.
              </p>
            </div>
            <FormField
              control={otpForm.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input placeholder="Your email" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full" disabled={isProcessing}>
              {isProcessing ? (
                <span className="flex items-center gap-2">
                  <LoaderCircleIcon className="h-4 w-4 animate-spin" />{' '}
                  Submitting...
                </span>
              ) : (
                'Register'
              )}
            </Button>
            <div className="text-center text-sm text-muted-foreground">
              <button
                type="button"
                className="font-semibold hover:text-primary"
                onClick={() => setStep('otp')}
              >
                Back to OTP
              </button>
            </div>
          </form>
        </Form>
      )}
    </>
  );
}
