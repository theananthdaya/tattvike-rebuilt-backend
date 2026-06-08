import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import TopicPage from "./pages/TopicPage";
import TopicsListPage from "./pages/TopicsListPage";
import StudentSubjectsPage from "./pages/StudentSubjectsPage";
import SubjectDetailPage from "./pages/SubjectDetailPage";
import SchedulePage from "./pages/SchedulePage";
import AssessmentsPage from "./pages/AssessmentsPage";
import ExamTopicsPage from "./pages/ExamTopicsPage";
import ExamTopicPage from "./pages/ExamTopicPage";
import ExamPracticePage from "./pages/ExamPracticePage";
import ExamPracticeAttemptsPage from "./pages/ExamPracticeAttemptsPage";
import LoginPage from "./pages/LoginPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import ChangePasswordPage from "./pages/ChangePasswordPage";
import AcceptInvitationPage from "./pages/AcceptInvitationPage";
import StudentRegistrationPage from "./pages/StudentRegistrationPage";
import StudentProfilePage from "./pages/student/ProfilePage";
import CompleteRegistrationPage from "./pages/CompleteRegistrationPage";
import { TeacherDashboard } from "./components/dashboard/TeacherDashboard";
import { TeacherExamTopicsPage } from "./pages/TeacherExamTopicsPage";
import { UnauthorizedExamplePage } from "./pages/UnauthorizedExamplePage";
import { RoleBasedRedirect } from "./components/auth/RoleBasedRedirect";
import BoardManagementPage from "./pages/platform-admin/BoardManagementPage";
import PlatformAdminDashboard from "./pages/platform-admin/PlatformAdminDashboard";
import SubjectManagementPage from "./pages/platform-admin/SubjectManagementPage";
import SchoolOnboardingPage from "./pages/platform-admin/SchoolOnboardingPage";
import LanguageSettingsPage from "./pages/platform-admin/LanguageSettingsPage";
import AcademicCalendarPage from "./pages/platform-admin/AcademicCalendarPage";
import GroupManagementPage from "./pages/platform-admin/GroupManagementPage";
import PlatformSettingsPage from "./pages/platform-admin/PlatformSettingsPage";
import PlatformTeachersPage from "./pages/platform-admin/platform-teachers/PlatformTeachersPage";
import CreatePlatformTeacherPage from "./pages/platform-admin/platform-teachers/CreatePlatformTeacherPage";
import PlatformTeacherDetailsPage from "./pages/platform-admin/platform-teachers/PlatformTeacherDetailsPage";
import EditPlatformTeacherPage from "./pages/platform-admin/platform-teachers/EditPlatformTeacherPage";
import TeacherDashboardPage from "./pages/teacher/DashboardPage";
import TeacherClassDashboardPage from "./pages/teacher/TeacherClassDashboardPage";
import TeacherStudentDashboardPage from "./pages/teacher/TeacherStudentDashboardPage";
import TeacherStudentDiagnosticsPage from "./pages/teacher/TeacherStudentDiagnosticsPage";
import StudentProgressPage from "./pages/teacher/StudentProgressPage";
import ExamSchedulePage from "./pages/teacher/ExamSchedulePage";
import StudentsPage from "./pages/teacher/StudentsPage";
import SettingsPage from "./pages/teacher/SettingsPage";
import SchoolTeachingSchedulePage from "./pages/school-teacher/SchoolTeachingSchedulePage";
import SchoolTeacherExamSchedulePage from "./pages/school-teacher/SchoolTeacherExamSchedulePage";

// Platform Teacher imports
import { PlatformTeacherDashboard } from "./pages/platform-teacher/PlatformTeacherDashboard";
import { BoardSubjectListPage } from "./pages/platform-teacher/BoardSubjectListPage";
import { BoardSubjectDetailPage } from "./pages/platform-teacher/BoardSubjectDetailPage";
import { ConceptAIContentPage } from "./pages/platform-teacher/ConceptAIContentPage";
import { QuestionBankPage } from "./pages/platform-teacher/QuestionBankPage";
import { AITrainingPage } from "./pages/platform-teacher/AITrainingPage";
import { PracticeConfigurationPage } from "./pages/platform-teacher/PracticeConfigurationPage";
import TeachingSchedulePage from "./pages/platform-teacher/TeachingSchedulePage";
import SchoolAdminDashboard from "./pages/school-admin/SchoolAdminDashboard";
import UserManagementPage from "./pages/school-admin/UserManagementPage";
import SchoolTeacherDetailsPage from "./pages/school-admin/SchoolTeacherDetailsPage";
import SchoolAcademicCalendarPage from "./pages/school-admin/SchoolAcademicCalendarPage";
import ParentDashboardPage from "./pages/parent/ParentDashboardPage";
import ChatMonitoringPage from "./pages/parent/ChatMonitoringPage";
import ThreadViewerPage from "./pages/parent/ThreadViewerPage";
import ParentChildrenPage from "./pages/parent/ParentChildrenPage";
import ParentChildDashboardPage from "./pages/parent/ParentChildDashboardPage";
import ParentRegistrationPage from "./pages/parent/ParentRegistrationPage";

import React from "react";
import { AuthProvider } from "./hooks/useAuth";
import { RequireAuth } from '@/components/auth/RequireAuth';
import { RequireRole } from '@/components/auth/RequireRole';
import { MobileAIRevisionChat } from './components/topic/MobileAIRevisionChat';
import { SplashScreen } from './components/ui/SplashScreen';
import { useSplashScreen } from './hooks/useSplashScreen';
import { AppWrapper } from './components/AppWrapper';
import { VoiceInputDemoPage } from './pages/VoiceInputDemoPage';
import { GeneralChatPage } from './pages/student/GeneralChatPage';
import { ChatOverlayProvider, useChatOverlay } from './contexts/ChatOverlayContext';
import { ChatOverlay } from './components/chat/ChatOverlay';
import { ConversationalUIProvider, useConversationalUI } from './contexts/ConversationalUIContext';
import { ConversationalUIOverlay } from './components/conversational-ui/ConversationalUIOverlay';
import { useAuth } from './hooks/useAuth';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 1000 * 60 * 5, // 5 minutes
    },
  },
});

// Inner component that has access to auth and chat overlay contexts
const AppContent = () => {
  const { profile } = useAuth();
  const { isOpen, openChat, closeChat } = useChatOverlay();
  const { isOpen: isConversationalOpen, closeConversation } = useConversationalUI();
  const isStudent = profile?.role === 'student';

  const handleChatOpenChange = (open: boolean) => {
    if (open) {
      openChat();
    } else {
      closeChat();
    }
  };

  const handleConversationalOpenChange = (open: boolean) => {
    if (!open) {
      closeConversation();
    }
  };

  return (
    <>
      <BrowserRouter>
        <TooltipProvider>
        <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<StudentRegistrationPage />} />
              <Route path="/register/parent" element={<ParentRegistrationPage />} />
              <Route path="/complete-registration" element={<CompleteRegistrationPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
              <Route path="/accept-invitation" element={<AcceptInvitationPage />} />
              <Route path="/change-password" element={<RequireAuth><ChangePasswordPage /></RequireAuth>} />
              <Route path="/dashboard" element={<RequireAuth><RoleBasedRedirect /></RequireAuth>} />
              
              {/* Student Routes */}
              <Route path="/" element={<RequireRole allowedRoles={['student']}><Index /></RequireRole>} />
              <Route path="/topic/:topicId" element={<RequireRole allowedRoles={['student']}><TopicPage /></RequireRole>} />
              <Route path="/topic/:topicId/revision/chat" element={<RequireRole allowedRoles={['student']}><MobileAIRevisionChat /></RequireRole>} />
              <Route path="/subjects/:subjectId/lessons/:lessonId/topics" element={<RequireRole allowedRoles={['student']}><TopicsListPage /></RequireRole>} />
              <Route path="/subjects" element={<RequireRole allowedRoles={['student']}><StudentSubjectsPage /></RequireRole>} />
              <Route path="/subjects/:subjectId" element={<RequireRole allowedRoles={['student']}><SubjectDetailPage /></RequireRole>} />
              <Route path="/schedule" element={<RequireRole allowedRoles={['student']}><SchedulePage /></RequireRole>} />
              <Route path="/assessments" element={<RequireRole allowedRoles={['student']}><AssessmentsPage /></RequireRole>} />
              <Route path="/exam-topics/:examId/:subjectId" element={<RequireRole allowedRoles={['student']}><ExamTopicsPage /></RequireRole>} />
              <Route path="/exam-topic/:examId/:subjectId/:topicId" element={<RequireRole allowedRoles={['student']}><ExamTopicPage /></RequireRole>} />
              <Route path="/exam-practice/:examId" element={<RequireRole allowedRoles={['student']}><ExamPracticePage /></RequireRole>} />
              <Route path="/exam-practice/:examId/attempts" element={<RequireRole allowedRoles={['student']}><ExamPracticeAttemptsPage /></RequireRole>} />
              <Route path="/profile" element={<RequireRole allowedRoles={['student']}><StudentProfilePage /></RequireRole>} />
              
                                      {/* Teacher Routes */}
                        <Route path="/teacher" element={<RequireRole allowedRoles={['school_teacher']}><TeacherDashboardPage /></RequireRole>} />
                        <Route path="/teacher/class-dashboard" element={<RequireRole allowedRoles={['school_teacher']}><TeacherClassDashboardPage /></RequireRole>} />
                        <Route path="/teacher/class-dashboard/student/:userId" element={<RequireRole allowedRoles={['school_teacher']}><TeacherStudentDashboardPage /></RequireRole>} />
                        <Route path="/teacher/class-dashboard/student/:userId/diagnostics" element={<RequireRole allowedRoles={['school_teacher']}><TeacherStudentDiagnosticsPage /></RequireRole>} />
                        <Route path="/teacher/exam-topics" element={<RequireRole allowedRoles={['school_teacher']}><TeacherExamTopicsPage /></RequireRole>} />
                        <Route path="/teacher/student-progress" element={<RequireRole allowedRoles={['school_teacher']}><StudentProgressPage /></RequireRole>} />
                        <Route path="/teacher/exam-schedule" element={<RequireRole allowedRoles={['school_teacher']}><SchoolTeacherExamSchedulePage /></RequireRole>} />
                        <Route path="/teacher/students" element={<RequireRole allowedRoles={['school_teacher']}><StudentsPage /></RequireRole>} />
                        <Route path="/teacher/teaching-schedule" element={<RequireRole allowedRoles={['school_teacher']}><SchoolTeachingSchedulePage /></RequireRole>} />
                        <Route path="/teacher/settings" element={<RequireRole allowedRoles={['school_teacher']}><SettingsPage /></RequireRole>} />
              
              {/* Platform Admin Routes */}
              <Route path="/platform-admin" element={<RequireRole allowedRoles={['platform_admin']}><PlatformAdminDashboard /></RequireRole>} />
              <Route path="/platform-admin/boards" element={<RequireRole allowedRoles={['platform_admin']}><BoardManagementPage /></RequireRole>} />
              <Route path="/platform-admin/subjects" element={<RequireRole allowedRoles={['platform_admin']}><SubjectManagementPage /></RequireRole>} />
              <Route path="/platform-admin/schools" element={<RequireRole allowedRoles={['platform_admin']}><SchoolOnboardingPage /></RequireRole>} />
              <Route path="/platform-admin/languages" element={<RequireRole allowedRoles={['platform_admin']}><LanguageSettingsPage /></RequireRole>} />
              <Route path="/platform-admin/calendar" element={<RequireRole allowedRoles={['platform_admin']}><AcademicCalendarPage /></RequireRole>} />
              <Route path="/platform-admin/groups" element={<RequireRole allowedRoles={['platform_admin']}><GroupManagementPage /></RequireRole>} />
              <Route path="/platform-admin/settings" element={<RequireRole allowedRoles={['platform_admin']}><PlatformSettingsPage /></RequireRole>} />
              
              {/* Platform Teacher Management Routes */}
              <Route path="/platform-admin/platform-teachers" element={<RequireRole allowedRoles={['platform_admin']}><PlatformTeachersPage /></RequireRole>} />
              <Route path="/platform-admin/platform-teachers/create" element={<RequireRole allowedRoles={['platform_admin']}><CreatePlatformTeacherPage /></RequireRole>} />
              <Route path="/platform-admin/platform-teachers/:id" element={<RequireRole allowedRoles={['platform_admin']}><PlatformTeacherDetailsPage /></RequireRole>} />
              <Route path="/platform-admin/platform-teachers/:id/edit" element={<RequireRole allowedRoles={['platform_admin']}><EditPlatformTeacherPage /></RequireRole>} />
              
              {/* Platform Teacher Routes */}
              <Route path="/platform-teacher" element={<RequireRole allowedRoles={['platform_teacher']}><PlatformTeacherDashboard /></RequireRole>} />
              <Route path="/platform-teacher/subjects" element={<RequireRole allowedRoles={['platform_teacher']}><BoardSubjectListPage /></RequireRole>} />
              <Route path="/platform-teacher/subjects/:subjectId/concepts/:conceptId/ai-content" element={<RequireRole allowedRoles={['platform_teacher']}><ConceptAIContentPage /></RequireRole>} />
              <Route path="/platform-teacher/subjects/:subjectId" element={<RequireRole allowedRoles={['platform_teacher']}><BoardSubjectDetailPage /></RequireRole>} />
              <Route path="/platform-teacher/questions" element={<RequireRole allowedRoles={['platform_teacher']}><QuestionBankPage /></RequireRole>} />
              <Route path="/platform-teacher/ai-training" element={<RequireRole allowedRoles={['platform_teacher']}><AITrainingPage /></RequireRole>} />
              <Route path="/platform-teacher/practice-configurations" element={<RequireRole allowedRoles={['platform_teacher']}><PracticeConfigurationPage /></RequireRole>} />
              <Route path="/platform-teacher/teaching-schedule" element={<RequireRole allowedRoles={['platform_teacher']}><TeachingSchedulePage /></RequireRole>} />
              
              {/* School Admin Routes */}
              <Route path="/school-admin" element={<RequireRole allowedRoles={['school_admin']}><SchoolAdminDashboard /></RequireRole>} />
              <Route path="/school-admin/users" element={<RequireRole allowedRoles={['school_admin']}><UserManagementPage /></RequireRole>} />
              <Route path="/school-admin/teachers/:id" element={<RequireRole allowedRoles={['school_admin']}><SchoolTeacherDetailsPage /></RequireRole>} />
              <Route path="/school-admin/calendar" element={<RequireRole allowedRoles={['school_admin']}><SchoolAcademicCalendarPage /></RequireRole>} />
              
              {/* Parent Routes */}
              <Route path="/parent" element={<RequireRole allowedRoles={['parent']}><ParentDashboardPage /></RequireRole>} />
              <Route path="/parent/chat-monitoring" element={<RequireRole allowedRoles={['parent']}><ChatMonitoringPage /></RequireRole>} />
              <Route path="/parent/children" element={<RequireRole allowedRoles={['parent']}><ParentChildrenPage /></RequireRole>} />
              <Route path="/parent/child/:studentId" element={<RequireRole allowedRoles={['parent']}><ParentChildDashboardPage /></RequireRole>} />
              <Route path="/parent/thread-viewer/:threadId" element={<RequireRole allowedRoles={['parent']}><ThreadViewerPage /></RequireRole>} />
              
              {/* Example Routes */}
              <Route path="/unauthorized-examples" element={<UnauthorizedExamplePage />} />
              <Route path="/voice-input-demo" element={<VoiceInputDemoPage />} />
              
              <Route path="*" element={<NotFound />} />
        </Routes>
        <Toaster />
        <Sonner />
        {isStudent && (
          <>
            <ChatOverlay open={isOpen} onOpenChange={handleChatOpenChange} />
            <ConversationalUIOverlay open={isConversationalOpen} onOpenChange={handleConversationalOpenChange} />
          </>
        )}
      </TooltipProvider>
      </BrowserRouter>
    </>
  );
};

const App = () => (
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ChatOverlayProvider>
          <ConversationalUIProvider>
            <AppWrapper>
              <AppContent />
            </AppWrapper>
          </ConversationalUIProvider>
        </ChatOverlayProvider>
      </AuthProvider>
    </QueryClientProvider>
  </React.StrictMode>
);

export default App;
