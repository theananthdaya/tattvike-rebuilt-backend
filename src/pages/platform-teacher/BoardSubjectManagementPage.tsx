import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PlatformTeacherLayout } from '@/components/layout/RoleBasedLayouts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { usePlatformTeacher } from '@/hooks/usePlatformTeacher';
import { useSubjectContentManagement } from '@/hooks/useSubjectContentManagement';
import { useAuth } from '@/hooks/useAuth';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { getBoardSubjectOverview } from '@/services/platformTeacherService';
import { 
  UIBoardSubjectOverview,
  UILessonCreateRequest,
  UILessonUpdateRequest,
  UITopicCreateRequest,
  UITopicUpdateRequest,
  UIConceptCreateRequest,
  UIConceptUpdateRequest,
  UILesson,
  UITopic,
  UIConcept,
  UIExtractedContent
} from '@/lib/types/uiModels';
import { LessonEditDialog } from '@/components/platform-teacher/LessonEditDialog';
import { TopicEditDialog } from '@/components/platform-teacher/TopicEditDialog';
import { ConceptEditDialog } from '@/components/platform-teacher/ConceptEditDialog';
import { PracticeConfigurationDisplay } from '@/components/platform-teacher/PracticeConfigurationDisplay';
import { ContentValidationPanel } from '@/components/platform-teacher/ContentValidationPanel';
import { TextbookUploadDialog } from '@/components/platform-teacher/TextbookUploadDialog';
import { ExtractedContentPreview } from '@/components/platform-teacher/ExtractedContentPreview';
import { UnpublishSubjectDialog } from '@/components/platform-teacher/UnpublishSubjectDialog';
import { AIProcessingDialog } from '@/components/platform-teacher/AIProcessingDialog';
import { 
  BookOpen, 
  Target, 
  Lightbulb, 
  Plus, 
  Edit3, 
  CheckCircle, 
  Clock, 
  ArrowLeft,
  Upload,
  CheckSquare,
  AlertCircle,
  Loader2,
  FileText
} from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

/**
 * Board Subject Management Page Component
 * Displays consolidated subject management interface
 */
export function BoardSubjectManagementPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const platformTeacherId = user?.id || '';
  const {
    assignedSubjects,
    markSubjectComplete,
    markSubjectPublished,
    unpublishSubject,
    checkSubjectUsage,
    isUnpublishing,
    isLoading,
    isLoadingSubjects,
    subjectsError
  } = usePlatformTeacher(platformTeacherId);

  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(null);
  const queryClient = useQueryClient();

  // Edit dialog states - using UI models only
  const [editingLesson, setEditingLesson] = useState<UILesson | null>(null);
  const [editingTopic, setEditingTopic] = useState<UITopic | null>(null);
  const [editingConcept, setEditingConcept] = useState<UIConcept | null>(null);
  const [createTopicLessonId, setCreateTopicLessonId] = useState<string | null>(null);
  const [createConceptTopicId, setCreateConceptTopicId] = useState<string | null>(null);
  const [textbookUploadDialogOpen, setTextbookUploadDialogOpen] = useState(false);
  const [extractedContentFile, setExtractedContentFile] = useState<File | null>(null);
  const [unpublishDialogOpen, setUnpublishDialogOpen] = useState(false);
  const [subjectUsageInfo, setSubjectUsageInfo] = useState<Array<{ schoolId: string; schoolName: string; status: string }>>([]);
  const [isLoadingUsage, setIsLoadingUsage] = useState(false);
  const [processingDialogOpen, setProcessingDialogOpen] = useState(false);
  const [processingType, setProcessingType] = useState<'extraction' | 'preload'>('extraction');

  // Use React Query for subject overview
  const {
    data: subjectOverview,
    isLoading: isLoadingOverview,
    error: overviewError
  } = useQuery<UIBoardSubjectOverview>({
    queryKey: ['board-subject-overview', platformTeacherId, selectedSubjectId],
    queryFn: () => getBoardSubjectOverview(platformTeacherId, selectedSubjectId!),
    enabled: !!platformTeacherId && !!selectedSubjectId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Subject content management hook
  const {
    createLesson,
    updateLesson,
    createTopic,
    updateTopic,
    createConcept,
    updateConcept,
    isCreatingLesson,
    isUpdatingLesson,
    isCreatingTopic,
    isUpdatingTopic,
    isCreatingConcept,
    isUpdatingConcept,
    updateLessonMutation,
    updateTopicMutation,
    updateConceptMutation,
    validateContent,
    isValidatingContent,
    validateContentMutation,
    uploadTextbookFile,
    isUploadingTextbook,
    processExtraction,
    isProcessingExtraction,
    processExtractionMutation,
    approveExtractedContent,
    isApprovingExtracted,
    approveExtractedMutation,
    regenerateExplanation,
    regenerateAssessment,
    isRegeneratingExplanation,
    isRegeneratingAssessment,
    subjectOverview: subjectManagementOverview
  } = useSubjectContentManagement(platformTeacherId, selectedSubjectId || undefined);

  const handleMarkComplete = (subjectId: string) => {
    markSubjectComplete(subjectId);
  };

  const handleMarkPublished = (subjectId: string) => {
    markSubjectPublished(subjectId);
  };

  const handleUnpublishClick = async (subjectId: string) => {
    setIsLoadingUsage(true);
    try {
      const usage = await checkSubjectUsage(subjectId);
      setSubjectUsageInfo(usage);
      setUnpublishDialogOpen(true);
    } catch (error) {
      console.error('Error checking subject usage:', error);
      // Still open dialog, but without usage info
      setSubjectUsageInfo([]);
      setUnpublishDialogOpen(true);
    } finally {
      setIsLoadingUsage(false);
    }
  };

  const handleUnpublish = (subjectId: string) => {
    unpublishSubject(subjectId);
    setUnpublishDialogOpen(false);
  };

  // Close processing dialog when extraction completes (success or error)
  useEffect(() => {
    if (!isProcessingExtraction && processingDialogOpen && processingType === 'extraction') {
      setProcessingDialogOpen(false);
    }
  }, [isProcessingExtraction, processingDialogOpen, processingType]);

  // Close processing dialog when approval completes (success or error)
  useEffect(() => {
    if (!isApprovingExtracted && processingDialogOpen && processingType === 'preload') {
      setProcessingDialogOpen(false);
    }
  }, [isApprovingExtracted, processingDialogOpen, processingType]);

  // Handle lesson create/update - using UI models
  const handleLessonCreate = (request: UILessonCreateRequest) => {
    createLesson(request);
    setEditingLesson(null);
    // Query invalidation is handled by the mutation's onSuccess
  };

  const handleLessonSave = (lessonId: string, request: UILessonUpdateRequest) => {
    updateLesson({ lessonId, request });
    setEditingLesson(null);
    // Query invalidation is handled by the mutation's onSuccess
  };

  // Handle topic create/update - using UI models
  const handleTopicCreate = (request: UITopicCreateRequest) => {
    createTopic(request);
    setEditingTopic(null);
    // Query invalidation is handled by the mutation's onSuccess
  };

  const handleTopicSave = (topicId: string, request: UITopicUpdateRequest) => {
    updateTopic({ topicId, request });
    setEditingTopic(null);
    // Query invalidation is handled by the mutation's onSuccess
  };

  // Handle concept create/update - using UI models
  const handleConceptCreate = (request: UIConceptCreateRequest) => {
    createConcept(request);
    setEditingConcept(null);
    // Query invalidation is handled by the mutation's onSuccess
  };

  const handleConceptSave = (conceptId: string, request: UIConceptUpdateRequest) => {
    updateConcept({ conceptId, request });
    setEditingConcept(null);
    // Query invalidation is handled by the mutation's onSuccess
  };

  const handleTextbookUpload = (file: File, fileName: string, fileSize: number, fileType: string) => {
    if (!selectedSubjectId) return;
    uploadTextbookFile({
      subjectId: selectedSubjectId,
      fileName,
      fileSize,
      fileType
    });
    // Store file reference for extraction
    setExtractedContentFile(file);
  };

  const handleExtractContent = () => {
    if (!selectedSubjectId || !extractedContentFile) {
      // Show alert that file is needed
      alert('Please upload a textbook file first before extracting content.');
      return;
    }
    setProcessingType('extraction');
    setProcessingDialogOpen(true);
    processExtraction({
      subjectId: selectedSubjectId,
      file: extractedContentFile
    });
  };

  const handleApproveExtractedContent = (content: UIExtractedContent) => {
    if (!selectedSubjectId) return;
    setProcessingType('preload');
    setProcessingDialogOpen(true);
    approveExtractedContent({
      subjectId: selectedSubjectId,
      extractedContent: content,
      pdfFile: extractedContentFile || undefined  // Pass the PDF file for figure extraction
    });
  };

  const handleRegenerateExplanation = (conceptTitle: string, options: { predefinedPrompt?: string; customPrompt?: string; relatedContentLinks?: string }) => {
    // TODO: Get conceptId from conceptTitle - for now using placeholder
    // In production, we'd need to map conceptTitle to conceptId from the extracted content
    const conceptId = `concept-${conceptTitle}`; // Placeholder - will need actual conceptId
    regenerateExplanation({
      conceptId,
      options
    });
  };

  const handleRegenerateAssessment = (conceptTitle: string, options: { predefinedPrompt?: string; customPrompt?: string; relatedContentLinks?: string }) => {
    // TODO: Get conceptId from conceptTitle - for now using placeholder
    // In production, we'd need to map conceptTitle to conceptId from the extracted content
    const conceptId = `concept-${conceptTitle}`; // Placeholder - will need actual conceptId
    regenerateAssessment({
      conceptId,
      options
    });
  };

  // Parse existing textbook info from subject overview
  const getExistingTextbook = () => {
    if (!subjectOverview?.textbookFile || !subjectOverview.textbookFile.trim()) return null;
    
    try {
      const metadata = JSON.parse(subjectOverview.textbookFile || '{}');
      return {
        fileName: metadata.fileName || 'Unknown',
        fileSize: metadata.fileSize || 0,
        uploadedAt: metadata.uploadedAt
      };
    } catch {
      // If parsing fails, return basic info
      return {
        fileName: subjectOverview.textbookFile,
        fileSize: 0,
        uploadedAt: undefined
      };
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'incomplete':
        return <Badge variant="secondary" className="bg-orange-100 text-orange-800">InComplete</Badge>;
      case 'complete':
        return <Badge variant="secondary" className="bg-green-100 text-green-800">Complete</Badge>;
      case 'published':
        return <Badge variant="secondary" className="bg-blue-100 text-blue-800">Published</Badge>;
      default:
        return <Badge variant="secondary">Unknown</Badge>;
    }
  };

  if (isLoading) {
    return (
      <PlatformTeacherLayout>
      <div className="flex items-center justify-center h-64">
        <div className="text-lg text-gray-600">Loading subjects...</div>
      </div>
      </PlatformTeacherLayout>
    );
  }

  if (subjectsError) {
    return (
      <PlatformTeacherLayout>
      <div className="flex items-center justify-center h-64">
          <div className="text-lg text-red-600">
            Error: {subjectsError?.message || 'Failed to load subjects'}
          </div>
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
          <h1 className="text-2xl font-bold text-gray-900">Board Subject Management</h1>
          <p className="text-sm text-gray-600">Manage content, validation, and publishing</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Subjects List */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>
              <span>Assigned Subjects</span>
            </CardTitle>
            <CardDescription>
              {assignedSubjects.length} subjects assigned
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="space-y-2">
              {assignedSubjects.map((subject) => (
                <div
                  key={subject.id}
                  className={`p-4 border-b cursor-pointer hover:bg-gray-50 ${
                    selectedSubjectId === subject.id ? 'bg-blue-50 border-blue-200' : ''
                  }`}
                  onClick={() => setSelectedSubjectId(subject.id)}
                >
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-medium text-gray-900">{subject.title}</h3>
                    {getStatusBadge(subject.status)}
                  </div>
                  <p className="text-sm text-gray-600 mb-2">{subject.description}</p>
                  <div className="flex items-center gap-4 text-xs text-gray-500">
                    <span>{subject.totalLessons} lessons</span>
                    <span>{subject.totalTopics} topics</span>
                    <span>{subject.totalConcepts} concepts</span>
                  </div>
                </div>
              ))}
              {assignedSubjects.length === 0 && (
                <div className="p-8 text-center text-gray-500">
                  <BookOpen className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p>No subjects assigned yet</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Subject Details */}
        <div className="lg:col-span-2 space-y-6">
          {selectedSubjectId && subjectOverview ? (
            <>
              {/* Subject Overview */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>{subjectOverview.title}</CardTitle>
                      <CardDescription>
                        Manage lessons, topics, and concepts for {subjectOverview.title}
                      </CardDescription>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-center">
                        <p className="text-2xl font-bold text-blue-600">{subjectOverview.lessons.length}</p>
                        <p className="text-sm text-gray-500">Lessons</p>
                      </div>
                      <div className="text-center">
                        <p className="text-2xl font-bold text-green-600">{subjectOverview.totalTopics}</p>
                        <p className="text-sm text-gray-500">Topics</p>
                      </div>
                      <div className="text-center">
                        <p className="text-2xl font-bold text-purple-600">{subjectOverview.totalConcepts}</p>
                        <p className="text-sm text-gray-500">Concepts</p>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    {getStatusBadge(subjectOverview.status)}
                    <Badge variant="outline">Version Control Active</Badge>
                    <div className="flex gap-2 ml-auto">
                      {subjectOverview.status === 'incomplete' && (
                        <Button 
                          size="sm" 
                          onClick={() => handleMarkComplete(selectedSubjectId)}
                        >
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Mark Complete
                        </Button>
                      )}
                      {subjectOverview.status === 'complete' && (
                        <Button 
                          size="sm" 
                          onClick={() => handleMarkPublished(selectedSubjectId)}
                        >
                          <Upload className="w-4 h-4 mr-2" />
                          Publish
                        </Button>
                      )}
                    </div>
                    </div>
                    
                    {/* Practice Configuration Display */}
                    <PracticeConfigurationDisplay
                      practiceConfigurationId={subjectOverview.practiceConfigurationId}
                      subjectId={selectedSubjectId || undefined}
                      subjectTitle={subjectOverview.title}
                      showManageLink={true}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Management Tabs */}
              <Card>
                <Tabs defaultValue="lessons" className="w-full">
                  <CardHeader>
                    <TabsList className="grid w-full grid-cols-6">
                      <TabsTrigger value="lessons">Lessons</TabsTrigger>
                      <TabsTrigger value="topics">Topics</TabsTrigger>
                      <TabsTrigger value="concepts">Concepts</TabsTrigger>
                      <TabsTrigger value="questions">Question Bank</TabsTrigger>
                      <TabsTrigger value="textbook">Textbook Upload</TabsTrigger>
                      <TabsTrigger value="validation">Content Validation</TabsTrigger>
                    </TabsList>
                  </CardHeader>

                  <CardContent>
                    <TabsContent value="lessons" className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-semibold">Lessons</h3>
                        <Button 
                          onClick={() => {
                            setEditingLesson(null);
                            setCreateTopicLessonId(null);
                          }}
                          disabled={subjectOverview.status === 'published'}
                          title={subjectOverview.status === 'published' ? 'Unpublish subject to enable adding lessons' : 'Add new lesson'}
                        >
                          <Plus className="w-4 h-4 mr-2" />
                          Add Lesson
                        </Button>
                      </div>

                      <div className="space-y-4">
                        {subjectOverview.lessons.map((lessonContent, index) => (
                          <Card key={lessonContent.lesson.id} className="border-l-4 border-l-blue-500">
                            <CardContent className="p-4">
                              <div className="flex items-center justify-between mb-3">
                                <div className="flex items-center gap-3">
                                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                                    <BookOpen className="w-5 h-5 text-blue-600" />
                                  </div>
                                  <div>
                                    <h4 className="font-semibold">Lesson {index + 1}: {lessonContent.lesson.title}</h4>
                                    <p className="text-sm text-gray-600">
                                      Order: {lessonContent.order} • {lessonContent.totalTopics} Topics
                                    </p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2">
                                  {getStatusBadge(lessonContent.status)}
                                  <Badge variant="outline">v1</Badge>
                                  <Button 
                                    variant="ghost" 
                                    size="sm"
                                    onClick={() => setEditingLesson(lessonContent.lesson)}
                                    disabled={subjectOverview.status === 'published'}
                                    title={subjectOverview.status === 'published' ? 'Unpublish subject to enable editing' : 'Edit lesson'}
                                  >
                                    <Edit3 className="w-4 h-4" />
                                  </Button>
                                </div>
                              </div>

                              {/* Topics in this lesson */}
                              <div className="ml-12 space-y-2">
                                {subjectOverview.status !== 'published' && (
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="mb-2"
                                    onClick={() => {
                                      setCreateTopicLessonId(lessonContent.lesson.id);
                                      setEditingTopic(null);
                                    }}
                                    title="Add topic to this lesson"
                                  >
                                    <Plus className="w-4 h-4 mr-2" />
                                    Add Topic
                                  </Button>
                                )}
                                {lessonContent.topics.map((topicContent) => (
                                  <div key={topicContent.topic.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                    <div className="flex items-center gap-3">
                                      <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                                        <Target className="w-4 h-4 text-green-600" />
                                      </div>
                                      <div>
                                        <p className="font-medium">{topicContent.topic.title}</p>
                                        <p className="text-sm text-gray-600">
                                          {topicContent.totalConcepts} Concepts • Order: {topicContent.order}
                                        </p>
                                      </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      {getStatusBadge(topicContent.status)}
                                      <Badge variant="outline">v1</Badge>
                                      <Button 
                                        variant="ghost" 
                                        size="sm"
                                        onClick={() => setEditingTopic(topicContent.topic)}
                                        disabled={subjectOverview.status === 'published'}
                                        title={subjectOverview.status === 'published' ? 'Unpublish subject to enable editing' : 'Edit topic'}
                                      >
                                        <Edit3 className="w-4 h-4" />
                                      </Button>
                                      {subjectOverview.status !== 'published' && (
                                        <Button 
                                          variant="ghost" 
                                          size="sm"
                                          onClick={() => {
                                            setCreateConceptTopicId(topicContent.topic.id);
                                            setEditingConcept(null);
                                          }}
                                          title="Add concept to this topic"
                                        >
                                          <Plus className="w-4 h-4" />
                                        </Button>
                                      )}
                                    </div>
                                  </div>
                                ))}
                                {lessonContent.topics.length === 0 && (
                                  <div className="p-3 bg-gray-50 rounded-lg text-center text-gray-500">
                                    No topics yet
                                  </div>
                                )}
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                        {subjectOverview.lessons.length === 0 && (
                          <div className="p-8 text-center text-gray-500">
                            <BookOpen className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                            <p>No lessons created yet</p>
                          </div>
                        )}
                      </div>
                    </TabsContent>

                    <TabsContent value="topics" className="space-y-4">
                      <div className="p-8 text-center text-gray-500">
                        <Target className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                        <p>Topics management coming soon</p>
                      </div>
                    </TabsContent>

                    <TabsContent value="concepts" className="space-y-4">
                      <div className="p-8 text-center text-gray-500">
                        <Lightbulb className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                        <p>Concepts management coming soon</p>
                      </div>
                    </TabsContent>

                    <TabsContent value="questions" className="space-y-4">
                      <div className="p-8 text-center text-gray-500">
                        <CheckSquare className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                        <p>Question Bank management coming soon</p>
                      </div>
                    </TabsContent>

                    <TabsContent value="textbook" className="space-y-4">
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="text-lg font-semibold">Textbook Upload</h3>
                            <p className="text-sm text-gray-600 mt-1">
                              Upload PDF textbook for AI content extraction
                            </p>
                          </div>
                          <Button onClick={() => setTextbookUploadDialogOpen(true)}>
                            <Upload className="w-4 h-4 mr-2" />
                            {getExistingTextbook() ? 'Re-upload Textbook' : 'Upload Textbook'}
                          </Button>
                        </div>

                        {/* Current Textbook Info */}
                        {getExistingTextbook() && (
                          <Card>
                            <CardContent className="p-4">
                              <div className="flex items-start gap-3">
                                <div className="p-2 bg-blue-100 rounded-lg">
                                  <BookOpen className="w-6 h-6 text-blue-600" />
                                </div>
                                <div className="flex-1">
                                  <p className="font-medium text-gray-900">
                                    {getExistingTextbook()?.fileName}
                                  </p>
                                  <p className="text-sm text-gray-600 mt-1">
                                    {getExistingTextbook()?.fileSize 
                                      ? `${(getExistingTextbook()!.fileSize / 1024 / 1024).toFixed(2)} MB`
                                      : 'Size not available'}
                                  </p>
                                  {getExistingTextbook()?.uploadedAt && (
                                    <p className="text-xs text-gray-500 mt-1">
                                      Uploaded: {new Date(getExistingTextbook()!.uploadedAt!).toLocaleDateString()}
                                    </p>
                                  )}
                                  <p className="text-xs text-amber-600 mt-2">
                                    File will be processed by AI service for content extraction
                                  </p>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        )}

                        {/* No Textbook State */}
                        {!getExistingTextbook() && (
                          <Card>
                            <CardContent className="p-8 text-center">
                        <Upload className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                              <p className="text-gray-600 mb-2">No textbook uploaded yet</p>
                              <p className="text-sm text-gray-500">
                                Upload a PDF textbook to enable AI content extraction
                              </p>
                            </CardContent>
                          </Card>
                        )}

                        {/* Extract Content Button */}
                        {getExistingTextbook() && (
                          <Card>
                            <CardContent className="p-4">
                              <div className="flex items-center justify-between">
                                <div>
                                  <h4 className="font-medium text-gray-900">Content Extraction</h4>
                                  <p className="text-sm text-gray-600 mt-1">
                                    Extract lessons, topics, and concepts from the uploaded textbook
                                  </p>
                                </div>
                                <Button
                                  onClick={handleExtractContent}
                                  disabled={isProcessingExtraction || !extractedContentFile}
                                  variant="outline"
                                >
                                  {isProcessingExtraction ? (
                                    <>
                                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                      Extracting...
                                    </>
                                  ) : (
                                    <>
                                      <FileText className="w-4 h-4 mr-2" />
                                      Extract Content
                                    </>
                                  )}
                                </Button>
                              </div>
                            </CardContent>
                          </Card>
                        )}

                        {/* Extracted Content Preview */}
                        {processExtractionMutation.data && (
                          <ExtractedContentPreview
                            extractedContent={processExtractionMutation.data}
                            isExtracting={isProcessingExtraction}
                            onApprove={handleApproveExtractedContent}
                            onRegenerateExplanation={handleRegenerateExplanation}
                            onRegenerateAssessment={handleRegenerateAssessment}
                            isApproving={isApprovingExtracted}
                            isRegenerating={isRegeneratingExplanation || isRegeneratingAssessment}
                            showActions={true}
                          />
                        )}

                        {/* Info Alert */}
                        <Alert>
                          <AlertCircle className="h-4 w-4" />
                          <AlertDescription className="text-sm">
                            <strong>Note:</strong> The textbook file will be sent to AI service for content extraction. 
                            Only file metadata (name, size, upload date) is stored in the database. 
                            AI service integration is pending.
                          </AlertDescription>
                        </Alert>
                      </div>
                    </TabsContent>

                    <TabsContent value="validation" className="space-y-4">
                      {selectedSubjectId ? (
                        <ContentValidationPanel
                          validation={validateContentMutation.data || subjectManagementOverview?.contentValidation}
                          isValidating={isValidatingContent}
                          onValidate={() => validateContent(selectedSubjectId)}
                          subjectId={selectedSubjectId}
                        />
                      ) : (
                      <div className="p-8 text-center text-gray-500">
                        <CheckSquare className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                          <p>Select a subject to validate content</p>
                      </div>
                      )}
                    </TabsContent>
                  </CardContent>
                </Tabs>
              </Card>
            </>
          ) : selectedSubjectId && isLoadingOverview ? (
            <Card>
              <CardContent className="p-8">
                <div className="text-center text-gray-500">
                  <Clock className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p>Loading subject details...</p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="p-8">
                <div className="text-center text-gray-500">
                  <BookOpen className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p>Select a subject to manage its content</p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Edit Dialogs */}
      <LessonEditDialog
        open={editingLesson !== null}
        onOpenChange={(open) => {
          if (!open) {
            setEditingLesson(null);
          }
        }}
        lesson={editingLesson}
        subjectId={selectedSubjectId || undefined}
        onCreate={handleLessonCreate}
        onSave={handleLessonSave}
        isSaving={isCreatingLesson || isUpdatingLesson}
      />

      <TopicEditDialog
        open={editingTopic !== null || createTopicLessonId !== null}
        onOpenChange={(open) => {
          if (!open) {
            setEditingTopic(null);
            setCreateTopicLessonId(null);
          }
        }}
        topic={editingTopic}
        lessonId={editingTopic ? editingTopic.lessonId : createTopicLessonId || undefined}
        onCreate={handleTopicCreate}
        onSave={handleTopicSave}
        isSaving={isCreatingTopic || isUpdatingTopic}
      />

      <ConceptEditDialog
        open={editingConcept !== null || createConceptTopicId !== null}
        onOpenChange={(open) => {
          if (!open) {
            setEditingConcept(null);
            setCreateConceptTopicId(null);
          }
        }}
        concept={editingConcept}
        topicId={editingConcept ? editingConcept.topicId : createConceptTopicId || undefined}
        onCreate={handleConceptCreate}
        onSave={handleConceptSave}
        isSaving={isCreatingConcept || isUpdatingConcept}
      />

      {/* Textbook Upload Dialog */}
      {selectedSubjectId && (
        <TextbookUploadDialog
          open={textbookUploadDialogOpen}
          onOpenChange={setTextbookUploadDialogOpen}
          subjectId={selectedSubjectId}
          subjectTitle={subjectOverview?.title}
          onUpload={handleTextbookUpload}
          isUploading={isUploadingTextbook}
          existingTextbook={getExistingTextbook()}
        />
      )}

      {/* AI Processing Loading Dialog */}
      <AIProcessingDialog
        open={processingDialogOpen}
        type={processingType}
      />
    </div>
    </PlatformTeacherLayout>
  );
}
