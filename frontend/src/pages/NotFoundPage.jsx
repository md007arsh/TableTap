import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Logo } from '../components/ui/Logo.jsx';
import { Button } from '../components/ui/Button.jsx';

export function NotFoundPage() {
  return (
    <div className="min-h-screen bg-cream flex flex-col items-center justify-center px-4 text-center">
      <Logo />
      <p className="mt-8 font-display text-6xl font-extrabold text-brand-500">404</p>
      <h1 className="mt-3 text-2xl font-bold text-ink">Page not found</h1>
      <p className="mt-2 max-w-md text-sm text-ink-muted">
        The page you are looking for does not exist or may have been moved.
      </p>
      <Link to="/" className="mt-6">
        <Button variant="primary">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to TableTap
        </Button>
      </Link>
    </div>
  );
}
