import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Home, 
  BookOpen, 
  GraduationCap, 
  Calendar, 
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
  User
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

interface TabletNavigationProps {
  className?: string;
}

const navItems = [
  { 
    icon: Home, 
    label: 'Dashboard', 
    path: '/',
    description: 'View your progress'
  },
  { 
    icon: BookOpen, 
    label: 'Subjects', 
    path: '/subjects',
    description: 'Browse subjects'
  },
  { 
    icon: GraduationCap, 
    label: 'Exams', 
    path: '/assessments',
    description: 'Exam preparation'
  },
  { 
    icon: Calendar, 
    label: 'Schedule', 
    path: '/schedule',
    description: 'Academic schedule'
  },
  { 
    icon: Settings, 
    label: 'Settings', 
    path: '/settings',
    description: 'App settings'
  },
];

export const TabletNavigation: React.FC<TabletNavigationProps> = ({
  className
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const { signOut } = useAuth();

  const handleLogout = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <div className={cn(
      "flex flex-col h-full bg-card border-r border-border",
      "transition-all duration-300",
      isCollapsed ? "w-16" : "w-64",
      className
    )}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        {!isCollapsed && (
          <h2 className="text-lg font-semibold">AI Tutor</h2>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="ml-auto"
        >
          {isCollapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </Button>
      </div>

      {/* Navigation Items */}
      <ScrollArea className="flex-1 px-3 py-2">
        <div className="space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            
            return (
              <Button
                key={item.path}
                variant={isActive ? "default" : "ghost"}
                className={cn(
                  "w-full justify-start gap-3",
                  "min-h-[48px]",
                  isCollapsed && "justify-center px-2"
                )}
                onClick={() => navigate(item.path)}
              >
                <Icon className="h-5 w-5 flex-shrink-0" />
                {!isCollapsed && (
                  <div className="flex flex-col items-start">
                    <span className="font-medium">{item.label}</span>
                    <span className="text-xs text-muted-foreground">
                      {item.description}
                    </span>
                  </div>
                )}
              </Button>
            );
          })}
          {/* Logout Button */}
          <Button
            variant="ghost"
            className={cn(
              "w-full justify-start gap-3 mt-2",
              "min-h-[48px]",
              isCollapsed && "justify-center px-2"
            )}
            onClick={handleLogout}
          >
            <LogOut className="h-5 w-5 flex-shrink-0" />
            {!isCollapsed && <span>Logout</span>}
          </Button>
        </div>
      </ScrollArea>
      
      {/* Profile Section */}
      <div className="border-t p-3">
        <Button
          variant="ghost"
          className={cn(
            "w-full justify-start gap-3",
            "min-h-[48px]",
            isCollapsed && "justify-center px-2"
          )}
        >
          <User className="h-5 w-5 flex-shrink-0" />
          {!isCollapsed && <span>Profile</span>}
        </Button>
      </div>
    </div>
  );
}; 