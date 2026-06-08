import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

export function useUnauthorizedNavigation() {
  const navigate = useNavigate();
  const { profile } = useAuth();

  const handleUnauthorizedAccess = useCallback((requiredRoles: string[], attemptedPath: string) => {
    const currentRole = profile?.role || 'unknown';
    
    // Show toast notification
    toast.error('Access Denied', {
      description: `This page is for ${requiredRoles.join(' or ')} users only. Your role: ${currentRole}`,
      duration: 5000,
      action: {
        label: 'Go to My Dashboard',
        onClick: () => {
          if (currentRole === 'school_teacher') {
            navigate('/teacher');
          } else if (currentRole === 'student') {
            navigate('/');
          } else {
            navigate('/dashboard');
          }
        }
      }
    });

    // Navigate to appropriate dashboard
    if (currentRole === 'school_teacher') {
      navigate('/teacher');
    } else if (currentRole === 'student') {
      navigate('/');
    } else {
      navigate('/dashboard');
    }
  }, [navigate, profile]);

  const handleUnauthorizedAction = useCallback((action: string, requiredRoles: string[]) => {
    const currentRole = profile?.role || 'unknown';
    
    toast.error('Action Not Available', {
      description: `${action} is for ${requiredRoles.join(' or ')} users only. Your role: ${currentRole}`,
      duration: 4000
    });
  }, [profile]);

  return {
    handleUnauthorizedAccess,
    handleUnauthorizedAction
  };
} 