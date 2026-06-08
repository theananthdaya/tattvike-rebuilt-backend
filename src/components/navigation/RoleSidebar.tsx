import React, { useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import { 
  Home, 
  Book, 
  GraduationCap, 
  Calendar, 
  BookOpen, 
  BarChart3, 
  Users, 
  Building2, 
  School,
  Settings, 
  User, 
  HelpCircle, 
  Globe,
  LogOut,
  Layers,
  Brain,
  MessageSquare,
  LayoutDashboard
} from 'lucide-react';
import { RoleBranding } from './RoleBranding';
import { useChatOverlay } from '@/contexts/ChatOverlayContext';
import { CollapsibleSidebar } from '@/components/ui/CollapsibleSidebar';

interface RoleSidebarProps {
  role: 'student' | 'teacher' | 'platform_admin' | 'platform_teacher' | 'school_admin' | 'parent';
  isCollapsed: boolean;
  onToggle: () => void;
  schoolLogoUrl?: string | null;
  schoolName?: string | null;
  userFirstName?: string | null;
}

interface NavigationItem {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  path: string;
  category: 'primary' | 'secondary';
  isLogout?: boolean;
  isChatButton?: boolean;
}

interface SecondaryItem {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  path: string;
  category: 'secondary';
  isLogout?: boolean;
}

export const RoleSidebar: React.FC<RoleSidebarProps> = ({
  role,
  isCollapsed,
  onToggle,
  schoolLogoUrl,
  schoolName,
  userFirstName
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { signOut } = useAuth();

  const getNavigationItems = (): NavigationItem[] => {
    switch (role) {
      case 'student':
        return [
          // Primary navigation
          { icon: Home, label: "Dashboard", path: "/", category: 'primary' },
          { icon: Book, label: "Subjects", path: "/subjects", category: 'primary' },
          { icon: GraduationCap, label: "Exams", path: "/assessments", category: 'primary' },
          { icon: Calendar, label: "Schedule", path: "/schedule", category: 'primary' },
          { icon: MessageSquare, label: "Chat Assistant", path: "#chat", category: 'primary', isChatButton: true },
          // Secondary navigation
          { icon: Settings, label: "Settings", path: "/settings", category: 'secondary' },
          { icon: User, label: "Profile", path: "/profile", category: 'secondary' },
          { icon: HelpCircle, label: "Help", path: "/help", category: 'secondary' },
          { icon: LogOut, label: "Logout", path: "/logout", category: 'secondary', isLogout: true },
        ];
      case 'teacher':
        return [
          // Primary navigation
          { icon: Home, label: "Dashboard", path: "/teacher", category: 'primary' },
          { icon: LayoutDashboard, label: "Class Dashboard", path: "/teacher/class-dashboard", category: 'primary' },
          { icon: BookOpen, label: "Exam Topics", path: "/teacher/exam-topics", category: 'primary' },
          { icon: Calendar, label: "Exam Schedule", path: "/teacher/exam-schedule", category: 'primary' },
          { icon: Calendar, label: "Teaching Schedule", path: "/teacher/teaching-schedule", category: 'primary' },
          // Secondary navigation
          { icon: Settings, label: "Settings", path: "/teacher/settings", category: 'secondary' },
          { icon: User, label: "Profile", path: "/teacher/profile", category: 'secondary' },
          { icon: HelpCircle, label: "Help", path: "/teacher/help", category: 'secondary' },
          { icon: LogOut, label: "Logout", path: "/logout", category: 'secondary', isLogout: true },
        ];
      case 'platform_admin':
        return [
          // Primary navigation
          { icon: Home, label: "Dashboard", path: "/platform-admin", category: 'primary' },
          { icon: Building2, label: "Board Management", path: "/platform-admin/boards", category: 'primary' },
          { icon: BookOpen, label: "Subject Management", path: "/platform-admin/subjects", category: 'primary' },
          { icon: School, label: "School Onboarding", path: "/platform-admin/schools", category: 'primary' },
          { icon: Users, label: "Platform Teachers", path: "/platform-admin/platform-teachers", category: 'primary' },
          // Secondary navigation
          { icon: Globe, label: "Language Settings", path: "/platform-admin/languages", category: 'secondary' },
          { icon: Calendar, label: "Academic Calendar", path: "/platform-admin/calendar", category: 'secondary' },
          { icon: Building2, label: "Group Management", path: "/platform-admin/groups", category: 'secondary' },
          { icon: Settings, label: "Platform Settings", path: "/platform-admin/settings", category: 'secondary' },
          { icon: LogOut, label: "Logout", path: "/logout", category: 'secondary', isLogout: true },
        ];
      case 'platform_teacher':
        return [
          // Primary navigation
          { icon: Home, label: "Dashboard", path: "/platform-teacher", category: 'primary' },
          { icon: Layers, label: "Subject Management", path: "/platform-teacher/subjects", category: 'primary' },
          { icon: Calendar, label: "Teaching Schedule", path: "/platform-teacher/teaching-schedule", category: 'primary' },
          { icon: HelpCircle, label: "Question Bank", path: "/platform-teacher/questions", category: 'primary' },
          { icon: Brain, label: "AI Training", path: "/platform-teacher/ai-training", category: 'primary' },
          // Secondary navigation
          { icon: Settings, label: "Settings", path: "/platform-teacher/settings", category: 'secondary' },
          { icon: User, label: "Profile", path: "/platform-teacher/profile", category: 'secondary' },
          { icon: HelpCircle, label: "Help", path: "/platform-teacher/help", category: 'secondary' },
          { icon: LogOut, label: "Logout", path: "/logout", category: 'secondary', isLogout: true },
        ];
      case 'school_admin':
        return [
          // Primary navigation
          { icon: Home, label: "Dashboard", path: "/school-admin", category: 'primary' },
          { icon: Users, label: "User Management", path: "/school-admin/users", category: 'primary' },
          { icon: Calendar, label: "Academic Calendar", path: "/school-admin/calendar", category: 'primary' },
          // Secondary navigation
          { icon: Settings, label: "Settings", path: "/school-admin/settings", category: 'secondary' },
          { icon: User, label: "Profile", path: "/school-admin/profile", category: 'secondary' },
          { icon: HelpCircle, label: "Help", path: "/school-admin/help", category: 'secondary' },
          { icon: LogOut, label: "Logout", path: "/logout", category: 'secondary', isLogout: true },
        ];
      case 'parent':
        return [
          // Primary navigation
          { icon: Home, label: "Dashboard", path: "/parent", category: 'primary' },
          { icon: BarChart3, label: "Chat Monitoring", path: "/parent/chat-monitoring", category: 'primary' },
          { icon: Users, label: "My Children", path: "/parent/children", category: 'primary' },
          // Secondary navigation
          { icon: Settings, label: "Settings", path: "/parent/settings", category: 'secondary' },
          { icon: User, label: "Profile", path: "/parent/profile", category: 'secondary' },
          { icon: HelpCircle, label: "Help", path: "/parent/help", category: 'secondary' },
          { icon: LogOut, label: "Logout", path: "/logout", category: 'secondary', isLogout: true },
        ];
      default:
        return [];
    }
  };

  const getSecondaryItems = (): SecondaryItem[] => {
    switch (role) {
      case 'student':
        return [
          { icon: Settings, label: "Settings", path: "/settings", category: 'secondary' },
          { icon: User, label: "Profile", path: "/profile", category: 'secondary' },
          { icon: HelpCircle, label: "Help", path: "/help", category: 'secondary' },
          { icon: LogOut, label: "Logout", path: "/logout", category: 'secondary', isLogout: true },
        ];
      case 'teacher':
        return [
          { icon: Settings, label: "Settings", path: "/teacher/settings", category: 'secondary' },
          { icon: User, label: "Profile", path: "/teacher/profile", category: 'secondary' },
          { icon: HelpCircle, label: "Help", path: "/teacher/help", category: 'secondary' },
          { icon: LogOut, label: "Logout", path: "/logout", category: 'secondary', isLogout: true },
        ];
      case 'platform_admin':
        return [
          { icon: Globe, label: "Language Settings", path: "/platform-admin/languages", category: 'secondary' },
          { icon: Calendar, label: "Academic Calendar", path: "/platform-admin/calendar", category: 'secondary' },
          { icon: Settings, label: "Platform Settings", path: "/platform-admin/settings", category: 'secondary' },
          { icon: LogOut, label: "Logout", path: "/logout", category: 'secondary', isLogout: true },
        ];
      case 'platform_teacher':
        return [
          { icon: Settings, label: "Settings", path: "/platform-teacher/settings", category: 'secondary' },
          { icon: User, label: "Profile", path: "/platform-teacher/profile", category: 'secondary' },
          { icon: HelpCircle, label: "Help", path: "/platform-teacher/help", category: 'secondary' },
          { icon: LogOut, label: "Logout", path: "/logout", category: 'secondary', isLogout: true },
        ];
      default:
        return [];
    }
  };

  const navItems = getNavigationItems();
  const primaryItems = navItems.filter(item => item.category === 'primary');
  const secondaryItems = navItems.filter(item => item.category === 'secondary');

  const NavItem: React.FC<NavigationItem> = ({ icon: Icon, label, path, category, isLogout, isChatButton }) => {
    const isActive = location.pathname === path;
    const { openChat, isOpen: isChatOpen } = useChatOverlay();
    
    // For chat button, check if chat is open instead of path
    const isChatActive = isChatButton && isChatOpen;
    const isItemActive = isChatButton ? isChatActive : isActive;
    
    const handleClick = () => {
      if (isLogout) {
        handleLogout();
      } else if (isChatButton) {
        openChat();
      } else {
        navigate(path);
      }
    };
    
    // Special styling for Chat Assistant button to make it stand out
    if (isChatButton) {
      return (
        <Button
          variant={isChatActive ? "default" : "outline"}
          className={cn(
            "w-full justify-start gap-2 p-2 transition-all",
            isCollapsed && "justify-center",
            isChatActive 
              ? "bg-primary text-primary-foreground" 
              : "bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100 hover:border-blue-300"
          )}
          onClick={handleClick}
        >
          <Icon className="h-4 w-4" />
          {!isCollapsed && <span>{label}</span>}
        </Button>
      );
    }
    
    return (
      <Button
        variant={isItemActive ? "default" : "ghost"}
        className={cn(
          "w-full justify-start gap-2 p-2",
          isCollapsed && "justify-center",
          isLogout && "text-red-600 hover:text-red-700 hover:bg-red-50"
        )}
        onClick={handleClick}
      >
        <Icon className="h-4 w-4" />
        {!isCollapsed && <span>{label}</span>}
      </Button>
    );
  };

  const handleLogout = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <CollapsibleSidebar
      isCollapsed={isCollapsed}
      onToggle={onToggle}
      header={
        <RoleBranding 
          role={role} 
          schoolLogoUrl={schoolLogoUrl}
          schoolName={schoolName}
          userFirstName={userFirstName}
        />
      }
    >
      <div className="space-y-4">
        {/* Primary Navigation */}
        <div className="space-y-2">
          {!isCollapsed && (
            <div className="px-2 py-1 text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Main
            </div>
          )}
          {primaryItems.map((item) => (
            <NavItem key={item.path} {...item} />
          ))}
        </div>

        {/* Secondary Navigation */}
        {secondaryItems.length > 0 && (
          <div className="space-y-2">
            {!isCollapsed && (
              <div className="px-2 py-1 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                More
              </div>
            )}
            {secondaryItems.map((item) => (
              <NavItem key={item.path} {...item} />
            ))}
          </div>
        )}
      </div>
    </CollapsibleSidebar>
  );
};
