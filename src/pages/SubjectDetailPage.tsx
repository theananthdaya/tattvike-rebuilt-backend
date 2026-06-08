import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';
import { StudentLayout } from "@/components/layout/RoleBasedLayouts";
import { MobileLessonsView } from "@/components/dashboard/MobileLessonsView";
import { DesktopLessonsView } from "@/components/dashboard/DesktopLessonsView";

const SubjectDetailPage = () => {
  const { isMobile } = useResponsiveLayout();

  // Conditional rendering based on device type
  if (isMobile) {
    return <MobileLessonsView />;
  }

  // Desktop/Tablet layout with StudentLayout
  return (
    <StudentLayout>
      <DesktopLessonsView />
    </StudentLayout>
  );
};

export default SubjectDetailPage;
