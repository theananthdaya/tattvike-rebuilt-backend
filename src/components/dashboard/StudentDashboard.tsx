import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { 
  ChevronRight,
  Sparkles
} from "lucide-react";
import { StudentSubjectProgressSection }from "./StudentSubjectProgressSection";
import { ExamProgressSection } from "./ExamProgressSection";
import { LearningRecommendations } from "./LearningRecommendations";
import { MobileDashboard } from "./MobileDashboard";
import { useAuth } from '@/hooks/useAuth';
import { useEffect, useRef } from 'react';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';
import { useSchoolSummary } from '@/hooks/useSchoolManagement';
import { useConversationalUI } from '@/contexts/ConversationalUIContext';
import { useLearningRecommendations } from '@/hooks/useLearningRecommendations';



export const StudentDashboard = () => {
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const { isMobile } = useResponsiveLayout();
  const { schoolSummary } = useSchoolSummary(profile?.school_id || '');
  const { openConversation } = useConversationalUI();
  const { recommendations, isLoading: recommendationsLoading } = useLearningRecommendations();
  const hasOpenedOverlayRef = useRef(false);

  // Auto-open overlay when dashboard loads (after login)
  useEffect(() => {
    // Only open once per session, and only when data is loaded
    if (!hasOpenedOverlayRef.current && !recommendationsLoading && recommendations) {
      // Check if this is a fresh login
      const isFromLogin = sessionStorage.getItem('justLoggedIn') === 'true';
      
      if (isFromLogin) {
        // Open overlay with voice enabled (default)
        openConversation();
        hasOpenedOverlayRef.current = true;
        // Clear the flag
        sessionStorage.removeItem('justLoggedIn');
      }
    }
  }, [recommendationsLoading, recommendations, openConversation]);

  // Mobile Dashboard Layout
  if (isMobile) {
    return <MobileDashboard />;
  }

  // Desktop/Tablet Dashboard Layout (existing)
  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-4xl font-bold">Dashboard</h1>
          <p className="mt-2 text-muted-foreground">
            Track your progress and start learning
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            onClick={openConversation}
            variant="outline"
            className="gap-2"
            aria-label="Open Conversational AI"
          >
            <Sparkles className="h-4 w-4" />
            <span>Converse</span>
          </Button>
          {schoolSummary?.logoUrl && (
            <img
              src={schoolSummary.logoUrl}
              alt={schoolSummary.title || 'School'}
              className="h-16 w-16 object-contain flex-shrink-0"
            />
          )}
        </div>
      </div>

      {/* Section 1: Subject Progress */}
      <div>
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-semibold">Subject Progress</h2>
          <Button variant="outline" size="sm" className="gap-1" onClick={() => navigate('/subjects')}>
            All Subjects
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
        <StudentSubjectProgressSection />
      </div>

      {/* Section 2: Exam Progress */}
      <div>
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-semibold">Upcoming Exam Progress</h2>
          <Button variant="outline" size="sm" className="gap-1" onClick={() => navigate('/assessments')}>
            All Exams
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
        <ExamProgressSection />
      </div>

      {/* Section 3: Today's Focus */}
      <div>
        <LearningRecommendations />
      </div>
    </div>
  );
};
