import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { getProfile } from '@/services/profileService';
import { ProgressSection } from './ProgressSection';
import { LearningRecommendations } from './LearningRecommendations';
import { Skeleton } from '@/components/ui/skeleton';
import { useStudentSubjects } from '@/hooks/useStudentSubjects';
import { useNextUpcomingExam } from '@/hooks/useNextUpcomingExam';
import { useConversationalUI } from '@/contexts/ConversationalUIContext';
import { useLearningRecommendations } from '@/hooks/useLearningRecommendations';
import { Button } from '@/components/ui/button';
import { Sparkles } from 'lucide-react';

const LoadingState = () => (
  <div className="space-y-4">
    <div className="space-y-3">
      <Skeleton className="h-6 w-3/4" />
      <Skeleton className="h-4 w-1/2" />
    </div>
    <div className="grid grid-cols-2 gap-4">
      <Skeleton className="flex-1 h-24" />
      <Skeleton className="flex-1 h-24" />
    </div>
    <div className="space-y-3">
      <Skeleton className="h-20" />
      <Skeleton className="h-20" />
      <Skeleton className="h-20" />
    </div>
  </div>
);

// Welcome Header - now integrated into the main content area
const WelcomeHeader = ({ firstName, user, onOpenConversation }: { firstName?: string; user: any; onOpenConversation: () => void }) => {
  return (
    <div className="brand-gradient p-4 rounded-2xl mb-6">
      <div className="flex items-start justify-between mb-2">
        <div className="flex-1">
          <h1 className="text-xl font-bold mb-1">
            {firstName ? `Hi, ${firstName}! 👋` : user?.email ? `Hi ${user.email}` : 'Hi, Student! 👋'}
          </h1>
          <p className="text-blue-100 text-sm">
            Here's your learning status today
          </p>
        </div>
        <Button
          onClick={onOpenConversation}
          variant="secondary"
          size="sm"
          className="gap-1.5 ml-3 bg-white/20 hover:bg-white/30 text-white border-white/30"
          aria-label="Open Conversational AI"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span className="text-xs">Converse</span>
        </Button>
      </div>
    </div>
  );
};

export const MobileDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const [firstName, setFirstName] = useState<string | undefined>(undefined);
  const { openConversation } = useConversationalUI();
  const { recommendations, isLoading: recommendationsLoading } = useLearningRecommendations();
  const hasOpenedOverlayRef = useRef(false);
  
  // Use existing data hooks
  const { data: subjects, isLoading: subjectsLoading, error: subjectsError } = useStudentSubjects(profile?.school_id, profile?.grade);
  const { data: nextExam, isLoading: examLoading, error: examError } = useNextUpcomingExam();
  
  const isLoading = subjectsLoading || examLoading;
  const error = subjectsError || examError;

  // Fetch user's first name
  useEffect(() => {
    const fetchProfile = async () => {
      if (user?.id) {
        try {
          const profile = await getProfile(user.id);
          setFirstName(profile?.first_name);
        } catch (err) {
          console.error('Error fetching profile:', err);
        }
      }
    };
    fetchProfile();
  }, [user?.id]);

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

  const handleSubjectClick = (subjectId: string) => {
    navigate(`/subjects/${subjectId}`);
  };

  const handleExamClick = () => {
    navigate('/assessments');
  };

  if (isLoading) {
    return <LoadingState />;
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <p className="text-sm text-red-600">
          Unable to load dashboard data. Please try again later.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Header - now part of main content, not a separate header */}
      <WelcomeHeader firstName={firstName} user={user} onOpenConversation={openConversation} />
      
      {/* Progress Section */}
      <ProgressSection 
        subjects={subjects}
        nextExam={nextExam}
        onSubjectClick={handleSubjectClick}
        onExamClick={handleExamClick}
      />
      
      {/* Learning Recommendations */}
      <LearningRecommendations />
    </div>
  );
}; 