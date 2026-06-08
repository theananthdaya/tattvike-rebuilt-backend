import { useAuth } from '@/hooks/useAuth';
import { Navigate } from 'react-router-dom';
import { UnauthorizedPage } from './UnauthorizedPage';

export function RequireRole({ allowedRoles, children }: { allowedRoles: string[]; children: JSX.Element }) {
  const { profile, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }
  
  if (!profile) {
    return <Navigate to="/login" replace />;
  }
  
  if (!allowedRoles.includes(profile.role)) {
    return (
      <UnauthorizedPage 
        allowedRoles={allowedRoles} 
        currentRole={profile.role} 
      />
    );
  }
  
  return children;
} 