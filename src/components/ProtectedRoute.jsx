import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Loader2 } from 'lucide-react';

export default function ProtectedRoute({ allowedRoles }) {
  const { user, profile, loading } = useAuth();

  // 1. If Supabase is still pulling down the session cookies, show a loading spinner
  if (loading) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-slate-950 text-slate-500">
        <Loader2 className="h-7 w-7 text-indigo-500 animate-spin mb-3" />
        <p className="text-xs tracking-wider">Verifying access credentials...</p>
      </div>
    );
  }

  // 2. If no user session is found at all, boot them back out to the sign-in screen
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // 3. If a user exists but their profile role isn't authorized for this zone, push them to dashboard
  if (allowedRoles && !allowedRoles.includes(profile?.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  // 4. Everything matches! Render the child route layout cleanly using the router Outlet
  return <Outlet />; // Fixed the typo here
}