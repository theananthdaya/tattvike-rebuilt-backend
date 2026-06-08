import React from 'react';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';

interface RoleBrandingProps {
  role: 'student' | 'teacher' | 'platform_admin' | 'platform_teacher' | 'school_admin' | 'parent';
  className?: string;
  schoolLogoUrl?: string | null;
  schoolName?: string | null;
  /** When set, show greeting with name in the header for all roles (e.g. "Hi, Sathya") */
  userFirstName?: string | null;
  onNavigate?: () => void;
}

export const RoleBranding: React.FC<RoleBrandingProps> = ({ role, className = '', schoolLogoUrl, schoolName, userFirstName, onNavigate }) => {
  const navigate = useNavigate();

  const getBrandingTitle = (): string => {
    switch (role) {
      case 'student':
      case 'teacher':
      case 'parent':
        return 'Tattvik';
      case 'platform_admin':
        return 'Platform Admin';
      case 'platform_teacher':
        return 'Platform Teacher';
      case 'school_admin':
        return schoolName || 'School Admin';
      default:
        return 'Tattvik';
    }
  };

  const getHomePath = (): string => {
    switch (role) {
      case 'student':
        return '/';
      case 'teacher':
        return '/teacher';
      case 'platform_admin':
        return '/platform-admin';
      case 'platform_teacher':
        return '/platform-teacher';
      case 'school_admin':
        return '/school-admin';
      case 'parent':
        return '/parent';
      default:
        return '/';
    }
  };

  const brandingTitle = getBrandingTitle();
  const homePath = getHomePath();

  const handleClick = () => {
    navigate(homePath);
    onNavigate?.();
  };

  const greeting = userFirstName ? `Hi, ${userFirstName}` : null;

  // All roles: Tattvik icon + greeting or role title (consistent across roles; school logo is on dashboard only)
  return (
    <div 
      className={cn("flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity min-w-0", className)}
      onClick={handleClick}
      title={greeting || brandingTitle}
    >
      <img
        src="/tattvik-icon.png"
        alt="Tattvik"
        className="h-10 w-10 flex-shrink-0 object-contain"
      />
      {greeting ? (
        <span className="text-sm font-semibold truncate">{greeting}</span>
      ) : (
        <span className="text-sm font-semibold truncate">{brandingTitle}</span>
      )}
    </div>
  );
};
