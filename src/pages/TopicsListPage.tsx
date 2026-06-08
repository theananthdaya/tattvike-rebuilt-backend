import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';
import { StudentLayout } from "@/components/layout/RoleBasedLayouts";
import { MobileTopicsListView } from "@/components/dashboard/MobileTopicsListView";
import { DesktopTopicsListView } from "@/components/dashboard/DesktopTopicsListView";

const TopicsListPage = () => {
  const { isMobile } = useResponsiveLayout();

  // Conditional rendering based on device type
  if (isMobile) {
    return <MobileTopicsListView />;
  }

  // Desktop/Tablet layout with StudentLayout
  return (
    <StudentLayout>
      <DesktopTopicsListView />
    </StudentLayout>
  );
};

export default TopicsListPage;
