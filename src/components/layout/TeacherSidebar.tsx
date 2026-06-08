import { useCallback } from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useNavigate, useLocation } from "react-router-dom";
import {
  BookOpen,
  Calendar,
  ChevronLeft,
  Layout,
  LayoutDashboard,
  Settings,
  User,
  LogOut,
  BarChart3,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from '@/hooks/useAuth';

interface TeacherSidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
}

export const TeacherSidebar = ({ isCollapsed, onToggle }: TeacherSidebarProps) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { signOut } = useAuth();
  
  const navItems = [
    { icon: Layout, label: "Dashboard", path: "/teacher" },
    { icon: LayoutDashboard, label: "Class Dashboard", path: "/teacher/class-dashboard" },
    { icon: BookOpen, label: "Exam Topics", path: "/teacher/exam-topics" },
    { icon: Calendar, label: "Exam Schedule", path: "/teacher/exam-schedule" },
    { icon: Calendar, label: "Teaching Schedule", path: "/teacher/teaching-schedule" },
    { icon: Settings, label: "Settings", path: "/teacher/settings" },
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

  // Removed handleSwitchToStudent - teachers should not switch to student view

  return (
    <div
      className={cn(
        "flex h-screen flex-col border-r bg-card transition-all duration-300",
        isCollapsed ? "w-16" : "w-64"
      )}
    >
      <div className="flex items-center justify-between border-b p-4">
        {!isCollapsed && <span className="text-lg font-semibold">AI Tutor</span>}
        <Button
          variant="ghost"
          size="icon"
          className={cn("ml-auto", !isCollapsed && "rotate-180")}
          onClick={onToggle}
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
      </div>
      <ScrollArea className="flex-1 px-3 py-2">
        <div className="space-y-2">
          {navItems.map((item) => (
            <NavItem 
              key={item.path} 
              icon={item.icon} 
              label={item.label} 
              path={item.path} 
            />
          ))}
          <Button
            variant="ghost"
            className={cn(
              "w-full justify-start gap-2 p-2 mt-2",
              isCollapsed && "justify-center"
            )}
            onClick={handleLogout}
          >
            <LogOut size={20} />
            {!isCollapsed && <span>Logout</span>}
          </Button>
        </div>
      </ScrollArea>
      <div className="border-t p-3">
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
      </div>
    </div>
  );
}; 