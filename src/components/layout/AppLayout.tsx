import React, { useState } from 'react';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';
import { cn } from '@/lib/utils';
import { Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { RoleBottomNavigation } from '../navigation/RoleBottomNavigation';
import { HamburgerMenu } from '../navigation/HamburgerMenu';
import { RoleSidebar } from '../navigation/RoleSidebar';
import { RoleBranding } from '../navigation/RoleBranding';
import { useAuth } from '@/hooks/useAuth';
import { useSchoolSummary } from '@/hooks/useSchoolManagement';
import { FloatingChatButton } from '../chat/FloatingChatButton';

interface AppLayoutProps {
  children: React.ReactNode;
  className?: string;
  role: 'student' | 'teacher' | 'platform_admin' | 'platform_teacher' | 'school_admin' | 'parent';
  showNavigation?: boolean;
}

export const AppLayout: React.FC<AppLayoutProps> = ({
  children,
  className,
  role,
  showNavigation = true
}) => {
  const { isMobile, isTablet, isDesktop } = useResponsiveLayout();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [hamburgerOpen, setHamburgerOpen] = useState(false);
  const { profile } = useAuth();
  const { schoolSummary } = useSchoolSummary(profile?.school_id || '');

  // Get school info for school_admin role
  const schoolLogoUrl = role === 'school_admin' ? schoolSummary?.logoUrl : null;
  const schoolName = role === 'school_admin' ? schoolSummary?.title : null;
  const userFirstName = profile?.first_name ?? null;

  // Mobile Layout: Bottom Menu + Hamburger
  if (isMobile) {
    return (
      <div className={cn("flex flex-col min-h-screen bg-background", className)}>
        {/* Top Header with Hamburger */}
        <header className="flex h-16 items-center justify-between border-b px-4 bg-card">
          <RoleBranding 
            role={role} 
            schoolLogoUrl={schoolLogoUrl}
            schoolName={schoolName}
            userFirstName={userFirstName}
          />
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setHamburgerOpen(!hamburgerOpen)}
          >
            <Menu className="h-5 w-5" />
          </Button>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-hidden pb-20">
          <div className="h-full overflow-y-auto p-4">
            {children}
          </div>
        </main>

        {/* Bottom Navigation Menu */}
        {showNavigation && (
          <div className="fixed bottom-0 left-0 right-0 z-50 border-t bg-card">
            <RoleBottomNavigation role={role} />
          </div>
        )}

        {/* Hamburger Menu (Overlay) */}
        <HamburgerMenu 
          open={hamburgerOpen} 
          onOpenChange={setHamburgerOpen}
          role={role}
          schoolLogoUrl={schoolLogoUrl}
          schoolName={schoolName}
          userFirstName={userFirstName}
        />

        {/* Floating Chat Button (Student only) */}
        {role === 'student' && <FloatingChatButton />}
      </div>
    );
  }

  // Tablet & Desktop: Sidebar Layout
  if (isTablet || isDesktop) {
    const sidebarWidth = sidebarCollapsed ? "64px" : "256px";
    
    return (
      <div className={cn("flex min-h-screen bg-background", className)}>
        {/* Sidebar */}
        {showNavigation && (
          <aside className={cn(
            "flex-shrink-0 border-r bg-card transition-all duration-300",
            sidebarCollapsed ? "w-16" : "w-64"
          )}>
            <RoleSidebar 
              role={role}
              isCollapsed={sidebarCollapsed}
              onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
              schoolLogoUrl={schoolLogoUrl}
              schoolName={schoolName}
              userFirstName={userFirstName}
            />
          </aside>
        )}

        {/* Main Content */}
        <main className="flex-1 overflow-hidden">
          <div className={cn(
            "h-full overflow-y-auto",
            isTablet ? "p-6" : "p-8"
          )}>
            {children}
          </div>
        </main>
      </div>
    );
  }

  // Fallback
  return (
    <div className={cn("min-h-screen bg-background", className)}>
      {children}
    </div>
  );
}; 