import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Lock, Mail, Phone, ShieldCheck, Store, User } from 'lucide-react';
import { AuthLayout } from '../components/AuthLayout.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Alert } from '../components/ui/Alert.jsx';
import { Spinner } from '../components/ui/Spinner.jsx';
import { useAuth } from '../AuthContext.jsx';

function validateRegistrationForm(values) {
  const errors = {};
  if (!values.restaurantName.trim() || values.restaurantName.trim().length < 2) {
    errors.restaurantName = 'Please enter your restaurant name (at least 2 characters).';
  }
  if (!values.ownerName.trim() || values.ownerName.trim().length < 2) {
    errors.ownerName = 'Please enter the owner full name (at least 2 characters).';
  }
  if (!values.email.trim()) {
    errors.email = 'Email address is required.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }
  if (values.phone.trim() && !/^[+\d][\d\s()-]{6,19}$/.test(values.phone.trim())) {
    errors.phone = 'Please enter a valid phone number (7–20 digits).';
  }
  if (!values.password) {
    errors.password = 'Password is required.';
  } else if (values.password.length < 8) {
    errors.password = 'Password must be at least 8 characters.';
  } else if (!/[A-Za-z]/.test(values.password) || !/[0-9]/.test(values.password)) {
    errors.password = 'Password must include at least one letter and one number.';
  }
  if (values.confirmPassword !== values.password) {
    errors.confirmPassword = 'Passwords do not match.';
  }
  return errors;
}

export function RegisterPage() {
  const { register, isAuthenticated, isCheckingSession } = useAuth();
  const navigate = useNavigate();

  const [values, setValues] = useState({
    restaurantName: '',
    ownerName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    website: '', // Hidden anti-bot honeypot
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [pendingEmail, setPendingEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (isCheckingSession) {
    return <Spinner fullScreen label="Loading..." />;
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (formError) setFormError('');
    if (pendingEmail) setPendingEmail('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');
    setPendingEmail('');

    const validationErrors = validateRegistrationForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);
    try {
      const normalizedEmail = values.email.trim().toLowerCase();
      const result = await register({
        restaurantName: values.restaurantName.trim(),
        ownerName: values.ownerName.trim(),
        email: normalizedEmail,
        phone: values.phone.trim() || undefined,
        password: values.password,
        website: values.website,
      });

      navigate('/verify-email', {
        replace: true,
        state: {
          email: result?.email || normalizedEmail,
          cooldownSeconds: result?.cooldownSeconds ?? 60,
          expiresInMinutes: result?.expiresInMinutes ?? 10,
          devModeHint: Boolean(result?.devModeHint),
        },
      });
    } catch (err) {
      setFormError(err.message || 'Unable to create your account. Please try again.');
      if (err.errors && typeof err.errors === 'object') {
        setFieldErrors(err.errors);
      }
      if (err.code === 'EMAIL_NOT_VERIFIED') {
        setPendingEmail(err.meta?.email || values.email.trim().toLowerCase());
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Register your restaurant"
      subtitle="Create your TableTap owner account. We'll send a 6-digit OTP to verify your real email address."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-700">
            Log in here
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {formError && (
          <Alert variant="error">
            <p>{formError}</p>
            {pendingEmail && (
              <Link
                to="/verify-email"
                state={{ email: pendingEmail }}
                className="mt-2 inline-block font-semibold underline hover:text-red-950"
              >
                Go to email verification &rarr;
              </Link>
            )}
          </Alert>
        )}

        {/* Anti-bot honeypot field (hidden from real users) */}
        <div className="hidden" aria-hidden="true">
          <label htmlFor="website">Website</label>
          <input
            id="website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={values.website}
            onChange={handleChange}
          />
        </div>

        <Input
          id="restaurantName"
          name="restaurantName"
          label="Restaurant Name"
          placeholder="e.g. Saffron Kitchen"
          icon={Store}
          value={values.restaurantName}
          onChange={handleChange}
          error={fieldErrors.restaurantName}
          autoComplete="organization"
          required
        />

        <Input
          id="ownerName"
          name="ownerName"
          label="Owner Full Name"
          placeholder="e.g. Aarav Mehta"
          icon={User}
          value={values.ownerName}
          onChange={handleChange}
          error={fieldErrors.ownerName}
          autoComplete="name"
          required
        />

        <Input
          id="email"
          name="email"
          type="email"
          label="Real Email Address"
          placeholder="owner@yourrestaurant.com"
          icon={Mail}
          value={values.email}
          onChange={handleChange}
          error={fieldErrors.email}
          helperText="Disposable, fake, or temporary email domains are blocked."
          autoComplete="email"
          required
        />

        <Input
          id="phone"
          name="phone"
          type="tel"
          label="Phone Number (Optional)"
          placeholder="e.g. +91 98765 43210"
          icon={Phone}
          value={values.phone}
          onChange={handleChange}
          error={fieldErrors.phone}
          autoComplete="tel"
        />

        <Input
          id="password"
          name="password"
          type="password"
          label="Password"
          placeholder="Create a strong password"
          icon={Lock}
          value={values.password}
          onChange={handleChange}
          error={fieldErrors.password}
          helperText="Minimum 8 characters with at least one letter and one number."
          autoComplete="new-password"
          required
        />

        <Input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          label="Confirm Password"
          placeholder="Re-enter your password"
          icon={Lock}
          value={values.confirmPassword}
          onChange={handleChange}
          error={fieldErrors.confirmPassword}
          autoComplete="new-password"
          required
        />

        <Button
          type="submit"
          variant="primary"
          size="lg"
          isLoading={isSubmitting}
          className="w-full mt-2"
        >
          {isSubmitting ? 'Sending verification code...' : 'Create Account & Send OTP'}
        </Button>

        <p className="flex items-center justify-center gap-1.5 pt-1 text-xs text-ink-subtle">
          <ShieldCheck className="h-3.5 w-3.5 text-sage-600" aria-hidden="true" />
          Protected by email verification, anti-spam limits &amp; cooldowns
        </p>
      </form>
    </AuthLayout>
  );
}
