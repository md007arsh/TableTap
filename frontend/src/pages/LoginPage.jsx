import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Lock, Mail } from 'lucide-react';
import { AuthLayout } from '../components/AuthLayout.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Alert } from '../components/ui/Alert.jsx';
import { Spinner } from '../components/ui/Spinner.jsx';
import { useAuth } from '../AuthContext.jsx';

export function LoginPage() {
  const { login, isAuthenticated, isCheckingSession } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectPath = location.state?.from?.pathname || '/dashboard';

  const [values, setValues] = useState({ email: '', password: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [unverifiedEmail, setUnverifiedEmail] = useState('');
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
    if (unverifiedEmail) setUnverifiedEmail('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');
    setUnverifiedEmail('');

    const errors = {};
    if (!values.email.trim()) {
      errors.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }
    if (!values.password) {
      errors.password = 'Password is required.';
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);
    try {
      await login({
        email: values.email.trim().toLowerCase(),
        password: values.password,
      });
      navigate(redirectPath, { replace: true });
    } catch (err) {
      setFormError(err.message || 'Unable to log in. Please check your credentials.');
      if (err.errors && typeof err.errors === 'object') {
        setFieldErrors(err.errors);
      }
      if (err.code === 'EMAIL_NOT_VERIFIED') {
        setUnverifiedEmail(err.meta?.email || values.email.trim().toLowerCase());
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to your TableTap owner account to access your restaurant workspace."
      footer={
        <>
          New to TableTap?{' '}
          <Link to="/register" className="font-semibold text-brand-600 hover:text-brand-700">
            Register your restaurant
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {formError && (
          <Alert variant="error">
            <p>{formError}</p>
            {unverifiedEmail && (
              <Link
                to="/verify-email"
                state={{ email: unverifiedEmail }}
                className="mt-2 inline-block font-semibold underline hover:text-red-950"
              >
                Verify your email now &rarr;
              </Link>
            )}
          </Alert>
        )}

        <Input
          id="email"
          name="email"
          type="email"
          label="Email Address"
          placeholder="owner@yourrestaurant.com"
          icon={Mail}
          value={values.email}
          onChange={handleChange}
          error={fieldErrors.email}
          autoComplete="email"
          required
        />

        <Input
          id="password"
          name="password"
          type="password"
          label="Password"
          placeholder="Enter your password"
          icon={Lock}
          value={values.password}
          onChange={handleChange}
          error={fieldErrors.password}
          autoComplete="current-password"
          required
        />

        <Button
          type="submit"
          variant="primary"
          size="lg"
          isLoading={isSubmitting}
          className="w-full mt-2"
        >
          {isSubmitting ? 'Signing in...' : 'Log In'}
        </Button>
      </form>
    </AuthLayout>
  );
}
