import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { checkPasswordChangeRequired } from '@/services/profileService';

export function RoleBasedRedirect() {
  const { profile, user, loading } = useAuth();
  const [checkingPassword, setCheckingPassword] = useState(true);
  const [mustChangePassword, setMustChangePassword] = useState(false);

  useEffect(() => {
    const checkPassword = async () => {
      if (user && !loading) {
        const requiresChange = await checkPasswordChangeRequired();
        setMustChangePassword(requiresChange);
        setCheckingPassword(false);
      } else if (!user && !loading) {
        setCheckingPassword(false);
      }
    };
    checkPassword();
  }, [user, loading]);

  if (loading || checkingPassword) {
    return <div style={{textAlign: 'center', marginTop: '2rem'}}>Loading...</div>;
  }

  if (!profile) {
    return <Navigate to="/complete-registration" replace />;
  }

  // If password change is required, redirect to change password page
  if (mustChangePassword) {
    return <Navigate to="/change-password?firstLogin=true" replace />;
  }

  // Redirect based on role
  switch (profile.role) {
    case 'platform_admin':
      return <Navigate to="/platform-admin" replace />;
    case 'platform_teacher':
      return <Navigate to="/platform-teacher" replace />;
    case 'school_admin':
      return <Navigate to="/school-admin" replace />;
    case 'school_teacher':
      return <Navigate to="/teacher" replace />;
    case 'student':
      return <Navigate to="/" replace />;
    case 'parent':
      return <Navigate to="/parent" replace />;
    default:
      // For other roles, redirect to login or show unauthorized
      return <Navigate to="/login" replace />;
  }
} 