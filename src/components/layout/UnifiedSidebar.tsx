import React, { useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import { 
  Layout, 
  LayoutDashboard,
  BookOpen, 
  School, 
  Users, 
  Globe, 
  Settings, 
  ChevronLeft, 
  ChevronRight,
  Building2,
  GraduationCap,
  Calendar,
  BarChart3,
  Book,
  LogOut,
  User
} from 'lucide-react';

interface NavItem {
  icon: any;
  label: string;
  path: string;
}

interface UnifiedSidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
  role: 'student' | 'teacher' | 'platform_admin';
  title?: string;
}

export const UnifiedSidebar: React.FC<UnifiedSidebarProps> = ({ 
  isCollapsed, 
  onToggle,
  role,
  title
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { signOut } = useAuth();
  
  // Role-specific navigation items
  const getNavItems = (): NavItem[] => {
    switch (role) {
      case 'student':
        return [
          { icon: Layout, label: "Dashboard", path: "/" },
          { icon: Book, label: "Subjects", path: "/subjects" },
          { icon: GraduationCap, label: "Exams", path: "/assessments" },
          { icon: Calendar, label: "Schedule", path: "/schedule" },
          { icon: Settings, label: "Settings", path: "/settings" },
        ];
      case 'teacher':
        return [
          { icon: Layout, label: "Dashboard", path: "/teacher" },
          { icon: LayoutDashboard, label: "Class Dashboard", path: "/teacher/class-dashboard" },
          { icon: BookOpen, label: "Exam Topics", path: "/teacher/exam-topics" },
          { icon: Calendar, label: "Exam Schedule", path: "/teacher/exam-schedule" },
          { icon: Settings, label: "Settings", path: "/teacher/settings" },
        ];
      case 'platform_admin':
        return [
          { icon: Layout, label: "Dashboard", path: "/platform-admin" },
          { icon: Building2, label: "Board Management", path: "/platform-admin/boards" },
          { icon: BookOpen, label: "Subject Management", path: "/platform-admin/subjects" },
          { icon: School, label: "School Onboarding", path: "/platform-admin/schools" },
          { icon: Users, label: "Expert Teachers", path: "/platform-admin/expert-teachers" },
          { icon: Globe, label: "Language Settings", path: "/platform-admin/languages" },
          { icon: GraduationCap, label: "Academic Calendar", path: "/platform-admin/calendar" },
          { icon: Settings, label: "Platform Settings", path: "/platform-admin/settings" },
        ];
      default:
        return [];
    }
  };

  // Role-specific branding
  const getBranding = () => {
    switch (role) {
      case 'student':
        return { title: "AI Tutor", icon: GraduationCap };
      case 'teacher':
        return { title: "AI Tutor", icon: BookOpen };
      case 'platform_admin':
        return { title: "Platform Admin", icon: Building2 };
      default:
        return { title: "AI Tutor", icon: Layout };
    }
  };

  const navItems = getNavItems();
  const branding = getBranding();
  const displayTitle = title || branding.title;

  const NavItem = useCallback(
    ({ icon: Icon, label, path }: NavItem) => {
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
          <div className="flex items-center gap-2">
            <branding.icon className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-semibold">{displayTitle}</h2>
          </div>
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
      <ScrollArea className="flex-1 px-3 py-2">
        <div className="space-y-2">
          {navItems.map((item) => (
            <NavItem key={item.path} {...item} />
          ))}
        </div>
      </ScrollArea>

      {/* Footer */}
      <div className="border-t p-3">
        <div className="space-y-2">
          <Button
            variant="ghost"
            className={cn(
              "w-full justify-start gap-2 p-2",
              isCollapsed && "justify-center"
            )}
          >
            <User size={20} />
            {!isCollapsed && <span>Profile</span>}
          </Button>
          <Button
            variant="ghost"
            className={cn(
              "w-full justify-start gap-2 p-2",
              isCollapsed && "justify-center"
            )}
            onClick={handleLogout}
          >
            <LogOut size={20} />
            {!isCollapsed && <span>Logout</span>}
          </Button>
        </div>
      </div>
    </div>
  );
};
