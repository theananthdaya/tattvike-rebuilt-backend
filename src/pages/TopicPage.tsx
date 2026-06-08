import { useParams, useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import { StudentLayout } from "@/components/layout/RoleBasedLayouts";
import { Button } from "@/components/ui/button";
import { TopicStatus } from "@/components/layout/TopicStatus";
import { ArrowLeft } from "lucide-react";
import { useTopicWithProgress } from "@/hooks/useTopicWithProgress";
import { useTopicActions, getDefaultTabForStatus } from "@/hooks/useTopicActions";
import { TopicContent } from "@/components/topic/TopicContent";
import { TopicRevision } from "@/components/topic/TopicRevision";
import { TopicPractice } from "@/components/topic/TopicPractice";
import { TopicNavTabs } from "@/components/topic/TopicNavTabs";
import { useAuth } from "@/hooks/useAuth";
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';
import { MobileTopicRevision } from '@/components/topic/MobileTopicRevision';
import { MobileTopicPractice } from '@/components/topic/MobileTopicPractice';

const TopicPage = () => {
  const { topicId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { isMobile } = useResponsiveLayout();
  
  // Mobile state for navigation between revision and practice
  const [mobileView, setMobileView] = useState<'revision' | 'practice'>('revision');
  
  // Get the return path from location state or default to topics list
  const getReturnPath = () => {
    if (location.state?.returnTo) {
      return location.state.returnTo;
    }
    // Default to topics list - we'll need to construct this from the topic data
    return '/subjects';
  };
  
  // Custom hooks
  const { 
    topicData, 
    updateTopicStatus, 
    handlePracticeComplete,
    isLoading
  } = useTopicWithProgress(topicId);

  const { 
    currentTab, 
    setCurrentTab, 
    renderActionButtons 
  } = useTopicActions(topicData);
  
  const appliedDefaultForTopicIdRef = useRef<string | null>(null);

  // Set tab from location state (e.g. deep link) or once per topic by status: taught → revision, revised → practice
  useEffect(() => {
    const initialTab = location.state?.initialTab as 'content' | 'revision' | 'practice' | undefined;
    if (initialTab && (initialTab === 'content' || initialTab === 'revision' || initialTab === 'practice')) {
      setCurrentTab(initialTab);
      return;
    }
    if (!topicData) return;
    if (appliedDefaultForTopicIdRef.current === topicData.id) return;
    appliedDefaultForTopicIdRef.current = topicData.id;
    setCurrentTab(getDefaultTabForStatus(topicData.status));
  }, [location.state, topicData?.id, topicData?.status, topicData]);

  // Mobile navigation handlers
  const handleNavigateToPractice = () => {
    setMobileView('practice');
  };

  const handleNavigateToRevision = () => {
    setMobileView('revision');
  };

  return (
    <>
      {isMobile ? (
        // Mobile Layout
        <>
          {isLoading ? (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
              <div className="text-center">
                <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-gray-600">Loading topic data...</p>
              </div>
            </div>
          ) : !topicData ? (
            <div className="min-h-screen bg-gray-50">
              <div className="brand-gradient p-6 rounded-b-3xl mb-6">
                <div className="flex items-center gap-3 mb-4">
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="w-10 h-10 bg-white/20 rounded-full hover:bg-white/30"
                    onClick={() => navigate(getReturnPath(), { replace: true })}
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </Button>
                  <div>
                    <h1 className="text-xl font-bold">Topic Not Found</h1>
                    <p className="text-blue-100 text-sm">Unable to load topic data</p>
                  </div>
                </div>
              </div>
              <div className="px-4 pb-32">
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <p className="text-sm text-red-600">
                    The requested topic could not be found. Please try again.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            // Mobile Topic Views
            <>
              {mobileView === 'revision' && (
                <MobileTopicRevision onNavigateToPractice={handleNavigateToPractice} />
              )}
              {mobileView === 'practice' && (
                <MobileTopicPractice onNavigateToRevision={handleNavigateToRevision} />
              )}
            </>
          )}
        </>
      ) : (
        // Desktop Layout
        <StudentLayout>
          {isLoading ? (
            <div className="h-[60vh] flex items-center justify-center">
              <div className="text-center">
                <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-muted-foreground">Loading topic data...</p>
              </div>
            </div>
          ) : !topicData ? (
            <div>
              <div className="flex items-center gap-2 mb-8">
                <Button variant="outline" size="icon" onClick={() => navigate(getReturnPath(), { replace: true })}>
                  <ArrowLeft className="h-4 w-4" />
                </Button>
                <h1 className="text-2xl font-bold">Topic not found</h1>
              </div>
              <p>The requested topic could not be found.</p>
            </div>
          ) : (
            <div className="flex flex-col h-full min-h-0">
              <div className="flex items-center justify-between gap-4 mb-2 flex-shrink-0">
                <div className="flex items-center gap-2 min-w-0">
                  <Button variant="outline" size="icon" onClick={() => navigate(getReturnPath(), { replace: true })}>
                    <ArrowLeft className="h-4 w-4" />
                  </Button>
                  <h1 className="text-2xl font-bold truncate">{topicData.title}</h1>
                  <TopicStatus status={topicData.status} />
                </div>
                <TopicNavTabs
                  currentTab={currentTab}
                  setCurrentTab={setCurrentTab}
                  topicData={topicData}
                  className="flex-shrink-0"
                />
              </div>
              <p className="text-muted-foreground mb-4 flex-shrink-0">{topicData.description}</p>

              {currentTab === 'content' && (
                <TopicContent 
                  topicData={topicData}
                  updateTopicStatus={updateTopicStatus}
                  renderActionButtons={renderActionButtons}
                />
              )}
              
              {currentTab === 'revision' && (
                <div className="flex-1 min-h-0 flex flex-col">
                  <TopicRevision
                    topicData={topicData}
                    updateTopicStatus={updateTopicStatus}
                  />
                </div>
              )}

              {currentTab === 'practice' && (
                <TopicPractice 
                  topicData={topicData}
                  onPracticeComplete={handlePracticeComplete}
                />
              )}
            </div>
          )}
        </StudentLayout>
      )}
    </>
  );
};

export default TopicPage;
