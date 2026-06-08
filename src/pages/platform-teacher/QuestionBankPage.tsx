import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PlatformTeacherLayout } from '@/components/layout/RoleBasedLayouts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useQuestionBank } from '@/hooks/useQuestionBank';
import { usePlatformTeacher } from '@/hooks/usePlatformTeacher';
import { useAuth } from '@/hooks/useAuth';
import { QuestionFormDialog } from '@/components/platform-teacher/QuestionFormDialog';
import { QuestionList } from '@/components/platform-teacher/QuestionList';
import { UIQuestion, UIQuestionCreateRequest, UIQuestionUpdateRequest } from '@/lib/types/uiModels';
import { HelpCircle, Plus, ArrowLeft, BookOpen } from 'lucide-react';

/**
 * Question Bank Page Component
 * Subject-specific question management interface
 */
export function QuestionBankPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const platformTeacherId = user?.id || '';
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | undefined>(undefined);
  const [questionFormOpen, setQuestionFormOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<UIQuestion | null>(null);

  // Get assigned subjects
  const { assignedSubjects, isLoadingSubjects } = usePlatformTeacher(platformTeacherId);

  const {
    questionOverview,
    questionsBySubject,
    isLoadingOverview,
    isLoadingQuestionsBySubject,
    isCreatingQuestion,
    isUpdatingQuestion,
    isDeletingQuestion,
    overviewError,
    createQuestion,
    updateQuestionData,
    removeQuestion
  } = useQuestionBank(platformTeacherId, selectedSubjectId);

  const handleCreateQuestion = () => {
    setEditingQuestion(null);
    setQuestionFormOpen(true);
  };

  const handleEditQuestion = (question: UIQuestion) => {
    setEditingQuestion(question);
    setQuestionFormOpen(true);
  };

  const handleQuestionCreate = (request: UIQuestionCreateRequest) => {
    if (!selectedSubjectId) return;
    createQuestion({ subjectId: selectedSubjectId, request }, {
      onSuccess: () => {
        setQuestionFormOpen(false);
        setEditingQuestion(null);
      }
    });
  };

  const handleQuestionUpdate = (questionId: string, request: UIQuestionUpdateRequest) => {
    updateQuestionData({ questionId, request }, {
      onSuccess: () => {
        setQuestionFormOpen(false);
        setEditingQuestion(null);
      }
    });
  };

  const handleQuestionDelete = (questionId: string) => {
    removeQuestion(questionId);
  };

  if (isLoadingSubjects) {
    return (
      <PlatformTeacherLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-lg text-gray-600">Loading subjects...</div>
        </div>
      </PlatformTeacherLayout>
    );
  }

  return (
    <PlatformTeacherLayout>
      <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => {
          navigate('/platform-teacher');
        }}>
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Question Bank Management</h1>
          <p className="text-sm text-gray-600">Create and manage practice and exam questions by subject</p>
        </div>
      </div>

      {/* Subject Selection */}
      <Card>
        <CardHeader>
          <CardTitle>Select Subject</CardTitle>
          <CardDescription>Choose a subject to manage its question bank</CardDescription>
        </CardHeader>
        <CardContent>
          <Select
            value={selectedSubjectId || ''}
            onValueChange={(value) => setSelectedSubjectId(value || undefined)}
          >
            <SelectTrigger className="w-full md:w-[400px]">
              <SelectValue placeholder="Select a subject..." />
            </SelectTrigger>
            <SelectContent>
              {assignedSubjects.map(subject => (
                <SelectItem key={subject.id} value={subject.id}>
                  {subject.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Overview Stats */}
      {selectedSubjectId && questionOverview && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Questions</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {questionOverview.totalQuestions || 0}
                  </p>
                </div>
                <div className="p-3 bg-purple-100 rounded-lg">
                  <HelpCircle className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Needs Review</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {questionOverview.needsReview || 0}
                  </p>
                </div>
                <div className="p-3 bg-orange-100 rounded-lg">
                  <HelpCircle className="w-6 h-6 text-orange-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Mark Distribution */}
          {Object.keys(questionOverview.categorizedByMarks).length > 0 && (
            <Card>
              <CardContent className="p-6">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-2">By Marks</p>
                  <div className="space-y-1">
                    {Object.entries(questionOverview.categorizedByMarks).map(([mark, count]) => (
                      <div key={mark} className="flex justify-between text-sm">
                        <span>{mark} Mark{mark !== '1' ? 's' : ''}</span>
                        <span className="font-semibold">{count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Main Content */}
      {selectedSubjectId ? (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Question Bank - {questionOverview?.subjectName || 'Loading...'}</span>
              <Button 
                onClick={handleCreateQuestion}
                disabled={isCreatingQuestion || isUpdatingQuestion}
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Question
              </Button>
            </CardTitle>
            <CardDescription>
              Manage practice and exam questions for this subject
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoadingQuestionsBySubject ? (
              <div className="text-center py-8 text-muted-foreground">Loading questions...</div>
            ) : overviewError ? (
              <div className="text-center py-8 text-red-600">
                Error: {overviewError?.message || 'Failed to load questions'}
              </div>
            ) : questionsBySubject ? (
              <QuestionList
                questions={questionsBySubject}
                isLoading={isLoadingQuestionsBySubject}
                onEdit={handleEditQuestion}
                onDelete={handleQuestionDelete}
                isDeleting={isDeletingQuestion}
              />
            ) : (
              <div className="p-12 text-center text-gray-500">
                <HelpCircle className="w-16 h-16 mx-auto mb-6 text-gray-300" />
                <h3 className="text-xl font-semibold mb-2">No Questions Yet</h3>
                <p className="text-gray-600 mb-6 max-w-md mx-auto">
                  Start by creating your first question for this subject.
                </p>
                <Button onClick={handleCreateQuestion}>
                  <Plus className="w-4 h-4 mr-2" />
                  Create First Question
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent>
            <div className="p-12 text-center text-gray-500">
              <HelpCircle className="w-16 h-16 mx-auto mb-6 text-gray-300" />
              <h3 className="text-xl font-semibold mb-2">Select a Subject</h3>
              <p className="text-gray-600 mb-6 max-w-md mx-auto">
                Please select a subject from the dropdown above to view and manage its question bank.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Question Form Dialog */}
      {selectedSubjectId && (
        <QuestionFormDialog
          open={questionFormOpen}
          onOpenChange={setQuestionFormOpen}
          question={editingQuestion}
          subjectId={selectedSubjectId}
          onCreate={handleQuestionCreate}
          onSave={handleQuestionUpdate}
          isSaving={isCreatingQuestion || isUpdatingQuestion}
        />
      )}

      </div>
    </PlatformTeacherLayout>
  );
}
