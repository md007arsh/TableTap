import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BarChart3,
  BookOpen,
  Calendar,
  ClipboardList,
  LayoutGrid,
  LogOut,
  Mail,
  Phone,
  ShieldCheck,
  Store,
  User,
} from 'lucide-react';
import { useAuth } from '../AuthContext.jsx';
import { fetchMyRestaurant } from '../api.js';
import { Logo } from '../components/ui/Logo.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Alert } from '../components/ui/Alert.jsx';
import { FutureModuleCard } from '../components/FutureModuleCard.jsx';

const futureModules = [
  {
    icon: BookOpen,
    title: 'Menu Management',
    stage: 'Stage 2',
    description:
      'Create categories, add dishes, manage descriptions and prices, and keep your digital menu accurate in real time.',
  },
  {
    icon: LayoutGrid,
    title: 'Table Management',
    stage: 'Stage 3',
    description:
      'Organize dining room sections, seating capacity, and table identifiers for your restaurant floor.',
  },
  {
    icon: ClipboardList,
    title: 'Orders',
    stage: 'Stage 4',
    description:
      'Receive, track, and coordinate table-level customer orders smoothly from placement through completion.',
  },
  {
    icon: BarChart3,
    title: 'Reports',
    stage: 'Stage 5',
    description:
      'Review operational summaries and dining room trends once ordering activity is live on TableTap.',
  },
];

function formatDate(dateString) {
  if (!dateString) return 'Just now';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(dateString));
}

function formatDateTime(dateString) {
  if (!dateString) return 'First session';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(dateString));
}

export function DashboardPage() {
  const { user, restaurant: contextRestaurant, logout } = useAuth();
  const navigate = useNavigate();

  const [restaurantDetails, setRestaurantDetails] = useState(contextRestaurant);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Also fetch from the protected /api/v1/restaurant/me endpoint so live tenant data is verified
  useEffect(() => {
    let active = true;
    fetchMyRestaurant()
      .then((res) => {
        if (active && res?.data?.restaurant) {
          setRestaurantDetails(res.data.restaurant);
        }
      })
      .catch(() => {
        // Fallback smoothly to authenticated context data
      });
    return () => {
      active = false;
    };
  }, []);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
      navigate('/login', { replace: true });
    } finally {
      setIsLoggingOut(false);
    }
  };

  const displayRestaurant = restaurantDetails || user?.restaurant;

  return (
    <div className="min-h-screen bg-cream flex flex-col">
      <header className="sticky top-0 z-30 border-b border-line bg-surface/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 min-w-0">
            <Logo to="/dashboard" size="sm" />
            <span className="hidden h-5 w-px bg-line sm:block" aria-hidden="true" />
            <span className="hidden truncate text-sm font-medium text-ink-muted sm:block">
              {displayRestaurant?.name}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-ink leading-tight">
                {user?.fullName}
              </p>
              <p className="text-xs text-ink-subtle leading-tight">{user?.email}</p>
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={handleLogout}
              isLoading={isLoggingOut}
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>Logout</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-8 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <section className="relative overflow-hidden rounded-3xl bg-ink p-6 text-white shadow-card sm:p-9">
          <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-brand-500/25 blur-3xl" />
          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-2.5 max-w-2xl">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-brand-200 ring-1 ring-inset ring-white/15">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Owner Workspace &middot; Active
              </div>
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Welcome to TableTap, {user?.fullName}!
              </h1>
              <p className="text-sm leading-relaxed text-stone-300 sm:text-base">
                Your workspace for{' '}
                <span className="font-semibold text-white">
                  {displayRestaurant?.name}
                </span>{' '}
                is registered and ready. This initial release provides secure owner
                onboarding and account access—upcoming restaurant management modules will
                appear below as they are developed.
              </p>
            </div>
          </div>
        </section>

        <section aria-labelledby="account-details-heading" className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-line bg-surface p-6 shadow-xs">
            <div className="flex items-center gap-3 border-b border-line pb-4">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                <Store className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 id="account-details-heading" className="text-base font-semibold text-ink">
                  Restaurant Profile
                </h2>
                <p className="text-xs text-ink-subtle">Tenant record stored in PostgreSQL</p>
              </div>
            </div>

            <dl className="mt-4 divide-y divide-line text-sm">
              <div className="flex items-center justify-between gap-4 py-3">
                <dt className="text-ink-muted">Restaurant Name</dt>
                <dd className="font-semibold text-ink text-right">
                  {displayRestaurant?.name}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-3">
                <dt className="text-ink-muted">Workspace Slug</dt>
                <dd className="font-mono text-xs rounded-md bg-stone-100 px-2 py-1 text-ink">
                  {displayRestaurant?.slug}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-3">
                <dt className="text-ink-muted">Status</dt>
                <dd>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-sage-50 px-2.5 py-0.5 text-xs font-semibold text-sage-700 ring-1 ring-inset ring-sage-600/20">
                    <span className="h-1.5 w-1.5 rounded-full bg-sage-600" />
                    Active
                  </span>
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-3">
                <dt className="text-ink-muted flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  Registered On
                </dt>
                <dd className="font-medium text-ink">
                  {formatDate(displayRestaurant?.createdAt)}
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-2xl border border-line bg-surface p-6 shadow-xs">
            <div className="flex items-center gap-3 border-b border-line pb-4">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-stone-100 text-ink">
                <User className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-base font-semibold text-ink">Owner Details</h2>
                <p className="text-xs text-ink-subtle">Authenticated account information</p>
              </div>
            </div>

            <dl className="mt-4 divide-y divide-line text-sm">
              <div className="flex items-center justify-between gap-4 py-3">
                <dt className="text-ink-muted">Full Name</dt>
                <dd className="font-semibold text-ink text-right">{user?.fullName}</dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-3">
                <dt className="text-ink-muted flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  Email Address
                </dt>
                <dd className="flex flex-col items-end gap-1">
                  <span className="font-medium text-ink text-right break-all">
                    {user?.email}
                  </span>
                  {user?.emailVerified && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-sage-50 px-2 py-0.5 text-[11px] font-semibold text-sage-700 ring-1 ring-inset ring-sage-600/20">
                      <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                      Verified
                    </span>
                  )}
                </dd>
              </div>
              {user?.phone && (
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-ink-muted flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                    Phone Number
                  </dt>
                  <dd className="font-medium text-ink text-right">{user.phone}</dd>
                </div>
              )}
              <div className="flex items-center justify-between gap-4 py-3">
                <dt className="text-ink-muted">Role</dt>
                <dd>
                  <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700 ring-1 ring-inset ring-brand-600/15">
                    {user?.role || 'OWNER'}
                  </span>
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-3">
                <dt className="text-ink-muted">Last Login</dt>
                <dd className="text-xs font-medium text-ink">
                  {formatDateTime(user?.lastLoginAt)}
                </dd>
              </div>
            </dl>
          </div>
        </section>

        <section aria-labelledby="roadmap-heading" className="space-y-4">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 id="roadmap-heading" className="text-xl font-bold tracking-tight text-ink">
                Upcoming Platform Modules
              </h2>
              <p className="text-sm text-ink-muted">
                Placeholder sections reserved for future TableTap development stages.
              </p>
            </div>
            <span className="text-xs font-medium text-ink-subtle">
              Initial Release &middot; v0.1
            </span>
          </div>

          <Alert variant="info" title="Development notice">
            These sections are informational placeholders only. Menu management, table
            management, ordering, and reporting will be implemented in later stages.
          </Alert>

          <div className="grid gap-5 sm:grid-cols-2">
            {futureModules.map((mod) => (
              <FutureModuleCard key={mod.title} {...mod} />
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-line bg-surface py-5">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 text-xs text-ink-subtle sm:flex-row sm:px-6 lg:px-8">
          <p>TableTap &middot; Restaurant Owner Dashboard</p>
          <p>Version 0.1 &mdash; Authentication &amp; Onboarding Foundation</p>
        </div>
      </footer>
    </div>
  );
}
