import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { 
  Home, 
  BookOpen, 
  GraduationCap, 
  Calendar, 
  Menu,
  Settings,
  LogOut,
  User
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface MobileNavigationProps {
  className?: string;
}

const navItems = [
  { 
    icon: Home, 
    label: 'Home', 
    path: '/',
    description: 'Dashboard'
  },
  { 
    icon: BookOpen, 
    label: 'Subjects', 
    path: '/subjects',
    description: 'Subjects'
  },
  { 
    icon: GraduationCap, 
    label: 'Exams', 
    path: '/assessments',
    description: 'Exam Prep'
  },
  { 
    icon: Calendar, 
    label: 'Schedule', 
    path: '/schedule',
    description: 'Schedule'
  },
];

export const MobileNavigation: React.FC<MobileNavigationProps> = ({
  className
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { signOut } = useAuth();

  const handleLogout = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <>
      {/* Top Right Menu */}
      <div className="fixed top-4 right-4 z-50">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="h-10 w-10 p-0 rounded-full bg-background/95 backdrop-blur-sm border shadow-lg hover:bg-background/90 transition-all duration-200"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 mt-2">
            <DropdownMenuItem 
              onClick={() => navigate('/settings')}
              className="cursor-pointer"
            >
              <Settings className="mr-3 h-4 w-4" />
              <span>Settings</span>
            </DropdownMenuItem>
            <DropdownMenuItem className="cursor-pointer">
              <User className="mr-3 h-4 w-4" />
              <span>Profile</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem 
              onClick={handleLogout}
              className="text-red-600 focus:text-red-600 cursor-pointer"
            >
              <LogOut className="mr-3 h-4 w-4" />
              <span>Logout</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Bottom Navigation */}
      <nav className={cn(
        "fixed bottom-0 left-0 right-0 z-50",
        "bg-background/95 backdrop-blur-sm border-t border-border",
        "px-2 py-2 shadow-lg",
        className
      )}>
        <div className="flex justify-around items-center">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            
            return (
              <Button
                key={item.path}
                variant={isActive ? "default" : "ghost"}
                size="sm"
                className={cn(
                  "flex flex-col items-center justify-center",
                  "min-h-[48px] min-w-[48px] p-2",
                  "text-xs font-medium",
                  "rounded-lg transition-all duration-200",
                  isActive 
                    ? "bg-primary text-primary-foreground shadow-md" 
                    : "hover:bg-muted"
                )}
                onClick={() => navigate(item.path)}
              >
                <Icon className="h-5 w-5 mb-1" />
                <span className="text-[10px] leading-none">
                  {item.label}
                </span>
              </Button>
            );
          })}
        </div>
      </nav>
    </>
  );
}; 