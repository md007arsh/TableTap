import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { KeyRound, Mail, RefreshCw } from 'lucide-react';
import { AuthLayout } from '../components/AuthLayout.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Alert } from '../components/ui/Alert.jsx';
import { Spinner } from '../components/ui/Spinner.jsx';
import { useAuth } from '../AuthContext.jsx';

export function VerifyEmailPage() {
  const { verifyEmail, resendOtp, isAuthenticated, isCheckingSession } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const initialEmail = location.state?.email || '';
  const initialCooldown = location.state?.cooldownSeconds ?? 0;
  const expiresInMinutes = location.state?.expiresInMinutes ?? 10;
  const [devModeHint, setDevModeHint] = useState(Boolean(location.state?.devModeHint));

  const [email, setEmail] = useState(initialEmail);
  const [otp, setOtp] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [cooldown, setCooldown] = useState(initialCooldown);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  if (isCheckingSession) {
    return <Spinner fullScreen label="Loading..." />;
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleOtpChange = (event) => {
    const digitsOnly = event.target.value.replace(/\D/g, '').slice(0, 6);
    setOtp(digitsOnly);
    if (fieldErrors.otp) setFieldErrors((prev) => ({ ...prev, otp: '' }));
    if (formError) setFormError('');
  };

  const handleVerify = async (event) => {
    event.preventDefault();
    setFormError('');
    setSuccessMsg('');

    const errors = {};
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = 'Please enter the email address you registered with.';
    }
    if (!/^\d{6}$/.test(otp.trim())) {
      errors.otp = 'Please enter the 6-digit numeric verification code.';
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setIsVerifying(true);
    try {
      await verifyEmail({
        email: email.trim().toLowerCase(),
        otp: otp.trim(),
      });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setFormError(err.message || 'Verification failed. Please check the code and try again.');
      if (err.errors && typeof err.errors === 'object') {
        setFieldErrors(err.errors);
      }
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResend = async () => {
    setFormError('');
    setSuccessMsg('');

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFieldErrors({ email: 'Please enter a valid email address first.' });
      return;
    }

    setIsResending(true);
    try {
      const result = await resendOtp({ email: email.trim().toLowerCase() });
      setCooldown(result?.cooldownSeconds ?? 60);
      setDevModeHint(Boolean(result?.devModeHint));
      setOtp('');
      setSuccessMsg('A fresh 6-digit code has been sent if your account is pending verification.');
    } catch (err) {
      setFormError(err.message || 'Unable to resend code right now.');
      if (err.meta?.retryAfterSeconds) {
        setCooldown(err.meta.retryAfterSeconds);
      }
    } finally {
      setIsResending(false);
    }
  };

  return (
    <AuthLayout
      title="Verify your email"
      subtitle={`Enter the 6-digit code sent to ${email || 'your email address'}. Codes expire after ${expiresInMinutes} minutes.`}
      footer={
        <>
          Back to{' '}
          <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-700">
            Login
          </Link>
          {' '}&middot;{' '}
          <Link to="/register" className="font-semibold text-brand-600 hover:text-brand-700">
            Register again
          </Link>
        </>
      }
    >
      <form onSubmit={handleVerify} noValidate className="space-y-4">
        {devModeHint && (
          <Alert variant="info" title="Local testing mode">
            No email API key is configured yet, so your 6-digit OTP is printed inside the{' '}
            <strong>TableTap Backend</strong> terminal window.
          </Alert>
        )}

        {successMsg && <Alert variant="success">{successMsg}</Alert>}
        {formError && <Alert variant="error">{formError}</Alert>}

        <Input
          id="email"
          name="email"
          type="email"
          label="Email Address"
          placeholder="owner@yourrestaurant.com"
          icon={Mail}
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: '' }));
          }}
          error={fieldErrors.email}
          autoComplete="email"
          required
        />

        <Input
          id="otp"
          name="otp"
          type="text"
          inputMode="numeric"
          label="6-Digit Verification Code"
          placeholder="123456"
          icon={KeyRound}
          value={otp}
          onChange={handleOtpChange}
          error={fieldErrors.otp}
          maxLength={6}
          autoComplete="one-time-code"
          className="tracking-[0.35em] font-mono font-semibold text-center text-base"
          required
        />

        <Button
          type="submit"
          variant="primary"
          size="lg"
          isLoading={isVerifying}
          className="w-full"
        >
          {isVerifying ? 'Verifying...' : 'Verify Email & Continue'}
        </Button>

        <div className="flex flex-col items-center gap-2 border-t border-line pt-4 text-center">
          <p className="text-xs text-ink-muted">
            Didn&rsquo;t receive a code? Resends are rate-limited to stop spam.
          </p>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleResend}
            isLoading={isResending}
            disabled={cooldown > 0 || isResending}
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            {cooldown > 0 ? `Resend code in ${cooldown}s` : 'Resend verification code'}
          </Button>
        </div>
      </form>
    </AuthLayout>
  );
}
