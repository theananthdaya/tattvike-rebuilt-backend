import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { 
  Settings, 
  User, 
  HelpCircle, 
  Calendar, 
  Users, 
  Globe, 
  LogOut,
  Menu,
  Home,
  Book,
  GraduationCap
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { RoleBranding } from './RoleBranding';

interface HamburgerMenuProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  role: 'student' | 'teacher' | 'platform_admin' | 'platform_teacher' | 'school_admin' | 'parent';
  schoolLogoUrl?: string | null;
  schoolName?: string | null;
  userFirstName?: string | null;
}

interface NavigationItem {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  path: string;
}

export const HamburgerMenu: React.FC<HamburgerMenuProps> = ({ 
  open, 
  onOpenChange, 
  role,
  schoolLogoUrl,
  schoolName,
  userFirstName
}) => {
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const getPrimaryItems = (): NavigationItem[] => {
    switch (role) {
      case 'student':
        return [
          { icon: Home, label: "Dashboard", path: "/" },
          { icon: Book, label: "Subjects", path: "/subjects" },
          { icon: GraduationCap, label: "Exams", path: "/assessments" },
          { icon: Calendar, label: "Schedule", path: "/schedule" },
        ];
      default:
        return [];
    }
  };

  const getSecondaryItems = (): NavigationItem[] => {
    switch (role) {
      case 'student':
        return [
          { icon: Settings, label: "Settings", path: "/settings" },
          { icon: User, label: "Profile", path: "/profile" },
          { icon: HelpCircle, label: "Help", path: "/help" },
        ];
      case 'teacher':
        return [
          { icon: Calendar, label: "Exam Schedule", path: "/teacher/exam-schedule" },
          { icon: Settings, label: "Settings", path: "/teacher/settings" },
          { icon: User, label: "Profile", path: "/teacher/profile" },
          { icon: HelpCircle, label: "Help", path: "/teacher/help" },
        ];
      case 'platform_admin':
        return [
          { icon: Users, label: "Expert Teachers", path: "/platform-admin/expert-teachers" },
          { icon: Globe, label: "Languages", path: "/platform-admin/languages" },
          { icon: Calendar, label: "Calendar", path: "/platform-admin/calendar" },
          { icon: Settings, label: "Settings", path: "/platform-admin/settings" },
        ];
      case 'platform_teacher':
        return [
          { icon: Settings, label: "Settings", path: "/platform-teacher/settings" },
          { icon: User, label: "Profile", path: "/platform-teacher/profile" },
          { icon: HelpCircle, label: "Help", path: "/platform-teacher/help" },
        ];
      case 'school_admin':
        return [
          { icon: Settings, label: "Settings", path: "/school-admin/settings" },
          { icon: User, label: "Profile", path: "/school-admin/profile" },
          { icon: HelpCircle, label: "Help", path: "/school-admin/help" },
        ];
      default:
        return [];
    }
  };

  const primaryItems = getPrimaryItems();
  const secondaryItems = getSecondaryItems();

  const handleItemClick = (path: string) => {
    navigate(path);
    onOpenChange(false);
  };

  const handleLogout = async () => {
    await signOut();
    onOpenChange(false);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50">
      <div className="fixed right-0 top-0 h-full w-80 bg-card shadow-lg">
        <div className="flex h-full flex-col">
          {/* Header */}
          <div className="flex h-16 items-center justify-between border-b px-4">
            <RoleBranding 
              role={role} 
              schoolLogoUrl={schoolLogoUrl}
              schoolName={schoolName}
              userFirstName={userFirstName}
              onNavigate={() => onOpenChange(false)}
            />
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onOpenChange(false)}
            >
              <Menu className="h-5 w-5" />
            </Button>
          </div>

          {/* Navigation */}
          <div className="flex-1 overflow-y-auto p-4">
            <nav className="space-y-2">
              {/* Primary Navigation Items (for students) */}
              {primaryItems.length > 0 && (
                <>
                  {primaryItems.map((item) => {
                    const isActive = location.pathname === item.path;
                    return (
                      <Button
                        key={item.path}
                        variant="ghost"
                        className={cn(
                          "w-full justify-start gap-3 h-12",
                          isActive && "bg-primary/10 text-primary font-medium"
                        )}
                        onClick={() => handleItemClick(item.path)}
                      >
                        <item.icon className="h-5 w-5" />
                        {item.label}
                      </Button>
                    );
                  })}
                  {/* Divider between primary and secondary items */}
                  <div className="my-4 border-t" />
                </>
              )}
              
              {/* Secondary Navigation Items */}
              {secondaryItems.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <Button
                    key={item.path}
                    variant="ghost"
                    className={cn(
                      "w-full justify-start gap-3 h-12",
                      isActive && "bg-primary/10 text-primary font-medium"
                    )}
                    onClick={() => handleItemClick(item.path)}
                  >
                    <item.icon className="h-5 w-5" />
                    {item.label}
                  </Button>
                );
              })}
            </nav>
          </div>

          {/* Logout */}
          <div className="border-t p-4">
            <Button
              variant="ghost"
              className="w-full justify-start gap-3 h-12 text-red-600 hover:text-red-700 hover:bg-red-50"
              onClick={handleLogout}
            >
              <LogOut className="h-5 w-5" />
              Logout
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
