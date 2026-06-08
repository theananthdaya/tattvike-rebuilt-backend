import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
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
  Layers,
  HelpCircle,
  Brain,
  Settings,
  User,
  LayoutDashboard,
} from 'lucide-react';

interface RoleBottomNavigationProps {
  role: 'student' | 'teacher' | 'platform_admin' | 'platform_teacher' | 'school_admin' | 'parent';
}

interface NavigationItem {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  path: string;
}

export const RoleBottomNavigation: React.FC<RoleBottomNavigationProps> = ({ role }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const getNavigationItems = (): NavigationItem[] => {
    switch (role) {
      case 'student':
          return [
            { icon: Home, label: "Dashboard", path: "/" },
            { icon: Book, label: "Subjects", path: "/subjects" },
            { icon: GraduationCap, label: "Exams", path: "/assessments" },
          { icon: Calendar, label: "Schedule", path: "/schedule" },
          ];
      case 'teacher':
        return [
          { icon: Home, label: "Dashboard", path: "/teacher" },
          { icon: LayoutDashboard, label: "Class", path: "/teacher/class-dashboard" },
          { icon: BookOpen, label: "Exam Topics", path: "/teacher/exam-topics" },
          { icon: Calendar, label: "Exam Schedule", path: "/teacher/exam-schedule" },
        ];
      case 'platform_admin':
        return [
          { icon: Home, label: "Dashboard", path: "/platform-admin" },
          { icon: Building2, label: "Boards", path: "/platform-admin/boards" },
          { icon: BookOpen, label: "Subjects", path: "/platform-admin/subjects" },
          { icon: School, label: "Schools", path: "/platform-admin/schools" },
        ];
      case 'platform_teacher':
        return [
          { icon: Home, label: "Dashboard", path: "/platform-teacher" },
          { icon: Layers, label: "Subjects", path: "/platform-teacher/subjects" },
          { icon: HelpCircle, label: "Questions", path: "/platform-teacher/questions" },
          { icon: Brain, label: "AI Training", path: "/platform-teacher/ai-training" },
        ];
      case 'school_admin':
        return [
          { icon: Home, label: "Dashboard", path: "/school-admin" },
          { icon: Users, label: "Users", path: "/school-admin/users" },
          { icon: Settings, label: "Settings", path: "/school-admin/settings" },
          { icon: User, label: "Profile", path: "/school-admin/profile" },
        ];
      case 'parent':
        return [
          { icon: Home, label: "Dashboard", path: "/parent" },
          { icon: BarChart3, label: "Monitoring", path: "/parent/chat-monitoring" },
          { icon: Users, label: "Children", path: "/parent/children" },
          { icon: Settings, label: "Settings", path: "/parent/settings" },
        ];
      default:
        return [];
    }
  };

  const navItems = getNavigationItems();

  const BottomNavItem: React.FC<NavigationItem> = ({ icon: Icon, label, path }) => {
    const isActive = location.pathname === path;
    
    return (
      <Button
        variant="ghost"
        size="sm"
        className={cn(
          "flex flex-col items-center gap-1 h-auto py-2 px-1 min-w-0 flex-1",
          isActive 
            ? "text-primary bg-primary/10" 
            : "text-muted-foreground hover:text-foreground"
        )}
        onClick={() => navigate(path)}
      >
        <Icon className={cn("h-5 w-5", isActive ? "text-primary" : "")} />
        <span className="text-xs font-medium">{label}</span>
      </Button>
    );
  };

  return (
    <nav className="flex items-center justify-around px-2 py-2 bg-card border-t">
      {navItems.map((item) => (
        <BottomNavItem key={item.path} {...item} />
      ))}
    </nav>
  );
};
