import React, { useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import { 
  Layout, 
  BookOpen, 
  School, 
  Users, 
  Globe, 
  Settings, 
  ChevronLeft, 
  ChevronRight,
  Building2,
  GraduationCap
} from 'lucide-react';

interface PlatformAdminSidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
}

export const PlatformAdminSidebar: React.FC<PlatformAdminSidebarProps> = ({ 
  isCollapsed, 
  onToggle 
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { signOut } = useAuth();
  
  const navItems = [
    { 
      icon: Layout, 
      label: "Dashboard", 
      path: "/platform-admin" 
    },
    { 
      icon: Building2, 
      label: "Board Management", 
      path: "/platform-admin/boards" 
    },
    { 
      icon: BookOpen, 
      label: "Subject Management", 
      path: "/platform-admin/subjects" 
    },
    { 
      icon: School, 
      label: "School Onboarding", 
      path: "/platform-admin/schools" 
    },
    { 
      icon: Users, 
      label: "Expert Teachers", 
      path: "/platform-admin/expert-teachers" 
    },
    { 
      icon: Globe, 
      label: "Language Settings", 
      path: "/platform-admin/languages" 
    },
    { 
      icon: GraduationCap, 
      label: "Academic Calendar", 
      path: "/platform-admin/calendar" 
    },
    { 
      icon: Settings, 
      label: "Platform Settings", 
      path: "/platform-admin/settings" 
    },
  ];

  const NavItem = useCallback(
    ({ icon: Icon, label, path }: { icon: any; label: string; path: string }) => {
      const isActive = location.pathname === path;
      
      return (
        <Button
          variant={isActive ? "default" : "ghost"}
          className={cn(
            "w-full justify-start gap-2 p-2",
            isCollapsed && "justify-center"
          )}
          onClick={() => navigate(path)}
        >
          <Icon size={20} />
          {!isCollapsed && <span>{label}</span>}
        </Button>
      );
    },
    [isCollapsed, location.pathname, navigate]
  );

  const handleLogout = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <div className="flex h-full flex-col border-r bg-card">
      {/* Header */}
      <div className="flex h-16 items-center justify-between border-b px-4">
        {!isCollapsed && (
          <h2 className="text-lg font-semibold">Platform Admin</h2>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggle}
          className="h-8 w-8"
        >
          {isCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </Button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-2 p-4">
        {navItems.map((item) => (
          <NavItem key={item.path} {...item} />
        ))}
      </nav>

      {/* Footer */}
      <div className="border-t p-4">
        <Button
          variant="ghost"
          className={cn(
            "w-full justify-start gap-2",
            isCollapsed && "justify-center"
          )}
          onClick={handleLogout}
        >
          <Settings size={20} />
          {!isCollapsed && <span>Logout</span>}
        </Button>
      </div>
    </div>
  );
};
