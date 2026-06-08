import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { PlatformTeacherLayout } from '@/components/layout/RoleBasedLayouts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { usePlatformTeacher } from '@/hooks/usePlatformTeacher';
import { useSubjectContentManagement } from '@/hooks/useSubjectContentManagement';
import { useAuth } from '@/hooks/useAuth';
import { useQuery } from '@tanstack/react-query';
import { getBoardSubjectOverview } from '@/services/platformTeacherService';
import { getConceptsForSubject } from '@/services/subjectContentManagementService';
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
import { ContentValidationModal } from '@/components/platform-teacher/ContentValidationModal';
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
  FileText,
  Search,
  Filter,
  RefreshCw,
  Brain,
  Calendar
} from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

/**
 * Board Subject Detail Page Component
 * Displays subject detail with content management
 */
export function BoardSubjectDetailPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { subjectId } = useParams<{ subjectId: string }>();
  const platformTeacherId = user?.id || '';

  const {
    markSubjectComplete,
    markSubjectPublished,
    unpublishSubject,
    checkSubjectUsage,
    isUnpublishing
  } = usePlatformTeacher(platformTeacherId);

  // Edit dialog states
  const [editingLesson, setEditingLesson] = useState<UILesson | null>(null);
  const [editingTopic, setEditingTopic] = useState<UITopic | null>(null);
  const [editingConcept, setEditingConcept] = useState<UIConcept | null>(null);
  const [createTopicLessonId, setCreateTopicLessonId] = useState<string | null>(null);
  const [createConceptTopicId, setCreateConceptTopicId] = useState<string | null>(null);
  const [textbookUploadDialogOpen, setTextbookUploadDialogOpen] = useState(false);
  const [extractedContentFile, setExtractedContentFile] = useState<File | null>(null);
  const [validationModalOpen, setValidationModalOpen] = useState(false);
  const [unpublishDialogOpen, setUnpublishDialogOpen] = useState(false);
  const [subjectUsageInfo, setSubjectUsageInfo] = useState<Array<{ schoolId: string; schoolName: string; status: string }>>([]);
  const [isLoadingUsage, setIsLoadingUsage] = useState(false);
  const [processingDialogOpen, setProcessingDialogOpen] = useState(false);
  const [processingType, setProcessingType] = useState<'extraction' | 'preload'>('extraction');
  
  // Lessons tab filters
  const [lessonsFilterStatus, setLessonsFilterStatus] = useState<string>('all');
  
  // Topics tab filters
  const [topicsSearchQuery, setTopicsSearchQuery] = useState('');
  const [topicsFilterLesson, setTopicsFilterLesson] = useState<string>('all');
  const [topicsFilterStatus, setTopicsFilterStatus] = useState<string>('all');
  
  // Concepts tab filters
  const [conceptsSearchQuery, setConceptsSearchQuery] = useState('');
  const [conceptsFilterTopic, setConceptsFilterTopic] = useState<string>('all');
  const [conceptsFilterLesson, setConceptsFilterLesson] = useState<string>('all');
  const [conceptsFilterStatus, setConceptsFilterStatus] = useState<string>('all');
  

  // Use React Query for subject overview
  const {
    data: subjectOverview,
    isLoading: isLoadingOverview,
    error: overviewError
  } = useQuery<UIBoardSubjectOverview>({
    queryKey: ['board-subject-overview', platformTeacherId, subjectId],
    queryFn: () => getBoardSubjectOverview(platformTeacherId, subjectId!),
    enabled: !!platformTeacherId && !!subjectId,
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
  } = useSubjectContentManagement(platformTeacherId, subjectId || undefined);

  // Get concepts without AI content (for listing in tab)
  const { data: allConcepts = [], isLoading: isLoadingConcepts } = useQuery({
    queryKey: ['concepts', platformTeacherId, subjectId],
    queryFn: () => getConceptsForSubject(platformTeacherId, subjectId!),
    enabled: !!platformTeacherId && !!subjectId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Get all topics with their lesson info for Topics tab (sorted by lesson and topic order)
  const allTopics = useMemo(() => {
    if (!subjectOverview) return [];
    const topics: Array<{
      topic: UITopic;
      lesson: UILesson;
      conceptsCount: number;
      lessonOrder: number;
    }> = [];
    
    // Ensure deterministic ordering: sort lessons by order, then topics by order within each lesson
    const sortedLessons = [...subjectOverview.lessons].sort((a, b) => (a.order || 0) - (b.order || 0));
    
    sortedLessons.forEach(lessonContent => {
      const sortedTopics = [...lessonContent.topics].sort((a, b) => (a.order || 0) - (b.order || 0));
      
      sortedTopics.forEach(topicContent => {
        topics.push({
          topic: topicContent.topic,
          lesson: lessonContent.lesson,
          conceptsCount: topicContent.totalConcepts,
          lessonOrder: lessonContent.order || 0
        });
      });
    });
    
    // Final safeguard sort by lesson order then topic order
    return topics.sort((a, b) => {
      if (a.lessonOrder !== b.lessonOrder) {
        return a.lessonOrder - b.lessonOrder;
      }
      return (a.topic.order || 0) - (b.topic.order || 0);
    });
  }, [subjectOverview]);

  // Filtered lessons for Lessons tab (sorted by lesson order)
  const filteredLessons = useMemo(() => {
    if (!subjectOverview) return [];
    return [...subjectOverview.lessons]
      .filter(lessonContent => {
        if (lessonsFilterStatus !== 'all') {
          const status = lessonContent.status || 'incomplete';
          if (status !== lessonsFilterStatus) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) => (a.order || 0) - (b.order || 0));
  }, [subjectOverview, lessonsFilterStatus]);

  // Filtered topics for Topics tab (sorted by topic order within lesson)
  const filteredTopics = useMemo(() => {
    return allTopics
      .filter(t => {
        if (topicsSearchQuery) {
          const query = topicsSearchQuery.toLowerCase();
          if (!t.topic.title.toLowerCase().includes(query) && 
              !(t.topic.description && t.topic.description.toLowerCase().includes(query))) {
            return false;
          }
        }
        if (topicsFilterLesson !== 'all' && t.lesson.id !== topicsFilterLesson) {
          return false;
        }
        if (topicsFilterStatus !== 'all') {
          const status = t.topic.status || 'incomplete';
          if (status !== topicsFilterStatus) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) => {
        // sort by lesson order then topic order
        const lessonOrderDiff = (a.lessonOrder || 0) - (b.lessonOrder || 0);
        if (lessonOrderDiff !== 0) return lessonOrderDiff;
        return (a.topic.order || 0) - (b.topic.order || 0);
      });
  }, [allTopics, topicsSearchQuery, topicsFilterLesson, topicsFilterStatus]);

  // Filtered concepts for Concepts tab (sorted by lesson order -> topic order -> concept order)
  const filteredConcepts = useMemo(() => {
    if (!allConcepts) return [];
    
    const result = allConcepts.filter(concept => {
      if (conceptsSearchQuery) {
        const query = conceptsSearchQuery.toLowerCase();
        if (!concept.title.toLowerCase().includes(query)) {
          return false;
        }
      }
      
      // Status filter
      if (conceptsFilterStatus !== 'all') {
        const status = concept.status || 'incomplete';
        if (status !== conceptsFilterStatus) {
          return false;
        }
      }
      
      // Find the topic and lesson for this concept
      if (subjectOverview) {
        for (const lessonContent of subjectOverview.lessons) {
          for (const topicContent of lessonContent.topics) {
            if (topicContent.topic.id === concept.topicId) {
              if (conceptsFilterTopic !== 'all' && topicContent.topic.id !== conceptsFilterTopic) {
                return false;
              }
              if (conceptsFilterLesson !== 'all' && lessonContent.lesson.id !== conceptsFilterLesson) {
                return false;
              }
              return true;
            }
          }
        }
      }
      return true;
    });

    const getSortKey = (concept: UIConcept) => {
      let lessonOrder = 0;
      let topicOrder = 0;
      const conceptOrder = concept.order || 0;

      if (subjectOverview) {
        for (const lessonContent of subjectOverview.lessons) {
          for (const topicContent of lessonContent.topics) {
            if (topicContent.topic.id === concept.topicId) {
              lessonOrder = lessonContent.order || 0;
              topicOrder = topicContent.order || 0;
              return { lessonOrder, topicOrder, conceptOrder };
            }
          }
        }
      }

      return { lessonOrder, topicOrder, conceptOrder };
    };

    return result.sort((a, b) => {
      const aKey = getSortKey(a);
      const bKey = getSortKey(b);

      if (aKey.lessonOrder !== bKey.lessonOrder) {
        return aKey.lessonOrder - bKey.lessonOrder;
      }
      if (aKey.topicOrder !== bKey.topicOrder) {
        return aKey.topicOrder - bKey.topicOrder;
      }
      return aKey.conceptOrder - bKey.conceptOrder;
    });
  }, [allConcepts, conceptsSearchQuery, conceptsFilterTopic, conceptsFilterLesson, subjectOverview]);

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
      setSubjectUsageInfo([]);
      setUnpublishDialogOpen(true);
    } finally {
      setIsLoadingUsage(false);
    }
  };

  const handleUnpublish = () => {
    if (!subjectId) return;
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

  const handleLessonCreate = (request: UILessonCreateRequest) => {
    createLesson(request);
    setEditingLesson(null);
  };

  const handleLessonSave = (lessonId: string, request: UILessonUpdateRequest) => {
    updateLesson({ lessonId, request });
    setEditingLesson(null);
  };

  const handleTopicCreate = (request: UITopicCreateRequest) => {
    createTopic(request);
    setEditingTopic(null);
    setCreateTopicLessonId(null);
  };

  const handleTopicSave = (topicId: string, request: UITopicUpdateRequest) => {
    updateTopic({ topicId, request });
    setEditingTopic(null);
  };

  const handleConceptCreate = (request: UIConceptCreateRequest) => {
    createConcept(request);
    setEditingConcept(null);
    setCreateConceptTopicId(null);
  };

  const handleConceptSave = (conceptId: string, request: UIConceptUpdateRequest) => {
    updateConcept({ conceptId, request });
    setEditingConcept(null);
  };

  const handleTextbookUpload = (file: File, fileName: string, fileSize: number, fileType: string) => {
    if (!subjectId) return;
    uploadTextbookFile({
      subjectId,
      fileName,
      fileSize,
      fileType
    });
    setExtractedContentFile(file);
  };

  const handleExtractContent = () => {
    if (!subjectId || !extractedContentFile) {
      alert('Please upload a textbook file first before extracting content.');
      return;
    }
    setProcessingType('extraction');
    setProcessingDialogOpen(true);
    processExtraction({
      subjectId,
      file: extractedContentFile
    });
  };

  const handleApproveExtractedContent = (content: UIExtractedContent) => {
    if (!subjectId) return;
    setProcessingType('preload');
    setProcessingDialogOpen(true);
    approveExtractedContent({
      subjectId,
      extractedContent: content,
      pdfFile: extractedContentFile || undefined  // Pass the PDF file for figure extraction
    });
  };

  const handleRegenerateExplanation = (conceptId: string, options: { predefinedPrompt?: string; customPrompt?: string; relatedContentLinks?: string }) => {
    regenerateExplanation({
      conceptId,
      options
    });
  };

  const handleRegenerateAssessment = (conceptId: string, options: { predefinedPrompt?: string; customPrompt?: string; relatedContentLinks?: string }) => {
    regenerateAssessment({
      conceptId,
      options
    });
  };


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
      case 'active':
        return <Badge variant="secondary" className="bg-green-100 text-green-800">Active</Badge>;
      case 'deleted':
        return <Badge variant="secondary" className="bg-red-100 text-red-800">Deleted</Badge>;
      case 'complete':
        return <Badge variant="secondary" className="bg-green-100 text-green-800">Complete</Badge>;
      case 'published':
        return <Badge variant="secondary" className="bg-blue-100 text-blue-800">Published</Badge>;
      default:
        return <Badge variant="secondary">Unknown</Badge>;
    }
  };

  if (isLoadingOverview) {
    return (
      <PlatformTeacherLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-lg text-gray-600">Loading subject details...</div>
        </div>
      </PlatformTeacherLayout>
    );
  }

  if (overviewError || !subjectOverview || !subjectId) {
    return (
      <PlatformTeacherLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-lg text-red-600">
            Error: {overviewError?.message || 'Subject not found'}
          </div>
        </div>
      </PlatformTeacherLayout>
    );
  }

  const existingTextbook = getExistingTextbook();
  const hasExtractedContent = !!processExtractionMutation.data;
  const showValidationButton = hasExtractedContent && approveExtractedMutation.isSuccess;

  return (
    <PlatformTeacherLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => navigate('/platform-teacher/subjects')}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div className="flex-1">
            <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-gray-900">{subjectOverview.title}</h1>
              <Badge variant="outline" className="text-sm font-semibold">
                {subjectOverview.boardTitle} - Grade {subjectOverview.grade}
              </Badge>
            </div>
            <p className="text-sm text-gray-600">Manage content, validation, and publishing</p>
          </div>
        </div>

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
                      onClick={() => handleMarkComplete(subjectId)}
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Mark Complete
                    </Button>
                  )}
                  {subjectOverview.status === 'complete' && (
                    <Button 
                      size="sm" 
                      onClick={() => handleMarkPublished(subjectId)}
                    >
                      <Upload className="w-4 h-4 mr-2" />
                      Publish
                    </Button>
                  )}
                  {subjectOverview.status === 'published' && (
                    <>
                      <Button 
                        size="sm" 
                        onClick={() => navigate(`/platform-teacher/teaching-schedule?subjectId=${subjectId}&autoOpen=true`)}
                      >
                        <Calendar className="w-4 h-4 mr-2" />
                        Create Teaching Plan
                      </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => handleUnpublishClick(subjectId)}
                    >
                      Unpublish
                    </Button>
                    </>
                  )}
                </div>
              </div>
              
              {/* Practice Configuration and Textbook Upload Section */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Practice Configuration Display */}
                <div>
                  <PracticeConfigurationDisplay
                    practiceConfigurationId={subjectOverview.practiceConfigurationId}
                    subjectId={subjectId}
                    subjectTitle={subjectOverview.title}
                    showManageLink={true}
                  />
                </div>

                {/* Textbook Upload Section */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Textbook Upload</CardTitle>
                    <CardDescription>Upload PDF for AI content extraction</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {existingTextbook ? (
                      <>
                        <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
                          <div className="p-2 bg-blue-100 rounded-lg">
                            <BookOpen className="w-5 h-5 text-blue-600" />
                          </div>
                          <div className="flex-1">
                            <p className="font-medium text-gray-900">{existingTextbook.fileName}</p>
                            <p className="text-sm text-gray-600 mt-1">
                              {existingTextbook.fileSize 
                                ? `${(existingTextbook.fileSize / 1024 / 1024).toFixed(2)} MB`
                                : 'Size not available'}
                            </p>
                            {existingTextbook.uploadedAt && (
                              <p className="text-xs text-gray-500 mt-1">
                                Uploaded: {new Date(existingTextbook.uploadedAt).toLocaleDateString()}
                              </p>
                            )}
                          </div>
                        </div>
                        <Button 
                          onClick={() => setTextbookUploadDialogOpen(true)}
                          variant="outline"
                          className="w-full"
                        >
                          <Upload className="w-4 h-4 mr-2" />
                          Re-upload Textbook
                        </Button>
                      </>
                    ) : (
                      <Button 
                        onClick={() => setTextbookUploadDialogOpen(true)}
                        className="w-full"
                      >
                        <Upload className="w-4 h-4 mr-2" />
                        Upload Textbook
                      </Button>
                    )}

                    {/* Extract Content Button */}
                    {existingTextbook && !hasExtractedContent && (
                      <Button
                        onClick={handleExtractContent}
                        disabled={isProcessingExtraction || !extractedContentFile}
                        variant="outline"
                        className="w-full"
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
                    )}

                    {/* Validate Content Button (after extraction) */}
                    {showValidationButton && (
                      <Button
                        onClick={() => {
                          validateContent(subjectId);
                          setValidationModalOpen(true);
                        }}
                        className="w-full"
                      >
                        <CheckSquare className="w-4 h-4 mr-2" />
                        Validate Content
                      </Button>
                    )}
                  </CardContent>
                </Card>
              </div>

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
            </div>
          </CardContent>
        </Card>

        {/* Management Tabs */}
        <Card>
          <Tabs defaultValue="lessons" className="w-full">
            <CardHeader>
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="lessons">Lessons</TabsTrigger>
                <TabsTrigger value="topics">Topics</TabsTrigger>
                <TabsTrigger value="concepts">Concepts</TabsTrigger>
                <TabsTrigger value="questions">Question Bank</TabsTrigger>
              </TabsList>
            </CardHeader>

            <CardContent>
              {/* Lessons Tab */}
              <TabsContent value="lessons" className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">Lessons</h3>
                  <Button 
                    onClick={() => setEditingLesson(null)}
                    disabled={subjectOverview.status === 'published'}
                    title={subjectOverview.status === 'published' ? 'Unpublish subject to enable adding lessons' : 'Add new lesson'}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add Lesson
                  </Button>
                </div>

                {/* Filters */}
                <div className="flex items-center gap-4">
                  <Select value={lessonsFilterStatus} onValueChange={setLessonsFilterStatus}>
                    <SelectTrigger className="w-[200px]">
                      <SelectValue placeholder="Filter by status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="incomplete">Incomplete</SelectItem>
                      <SelectItem value="active">Active</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-4">
                  {filteredLessons.length === 0 ? (
                    <div className="p-8 text-center text-gray-500">
                      <BookOpen className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                      <p>{subjectOverview.lessons.length === 0 ? 'No lessons created yet' : 'No lessons match your filters'}</p>
                    </div>
                  ) : (
                    filteredLessons.map((lessonContent, index) => (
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
                          {[...lessonContent.topics]
                            .sort((a, b) => (a.order || 0) - (b.order || 0))
                            .map((topicContent) => (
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
                                {getStatusBadge(topicContent.status || 'incomplete')}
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
                    ))
                  )}
                </div>
              </TabsContent>

              {/* Topics Tab */}
              <TabsContent value="topics" className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">Topics</h3>
                  <Button 
                    onClick={() => {
                      if (subjectOverview.lessons.length > 0) {
                        setCreateTopicLessonId(subjectOverview.lessons[0].lesson.id);
                        setEditingTopic(null);
                      }
                    }}
                    disabled={subjectOverview.status === 'published' || subjectOverview.lessons.length === 0}
                    title={subjectOverview.lessons.length === 0 ? 'Create a lesson first' : subjectOverview.status === 'published' ? 'Unpublish subject to enable adding topics' : 'Add new topic'}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add Topic
                  </Button>
                </div>

                {/* Filters */}
                <div className="flex items-center gap-4">
                  <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input
                      placeholder="Search topics..."
                      value={topicsSearchQuery}
                      onChange={(e) => setTopicsSearchQuery(e.target.value)}
                      className="pl-9"
                    />
                  </div>
                  <Select value={topicsFilterLesson} onValueChange={setTopicsFilterLesson}>
                    <SelectTrigger className="w-[200px]">
                      <SelectValue placeholder="Filter by lesson" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Lessons</SelectItem>
                      {subjectOverview.lessons.map(lesson => (
                        <SelectItem key={lesson.lesson.id} value={lesson.lesson.id}>
                          {lesson.lesson.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select value={topicsFilterStatus} onValueChange={setTopicsFilterStatus}>
                    <SelectTrigger className="w-[200px]">
                      <SelectValue placeholder="Filter by status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="incomplete">Incomplete</SelectItem>
                      <SelectItem value="active">Active</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Topics Table */}
                <div className="border rounded-lg">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Topic</TableHead>
                        <TableHead>Lesson</TableHead>
                        <TableHead>Concepts</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredTopics.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center py-8 text-gray-500">
                            {allTopics.length === 0 ? 'No topics created yet' : 'No topics match your filters'}
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredTopics.map(({ topic, lesson, conceptsCount }) => (
                          <TableRow key={topic.id}>
                            <TableCell>
                              <div className="font-medium">{topic.title}</div>
                              {topic.description && (
                                <div className="text-sm text-gray-500 mt-1">{topic.description}</div>
                              )}
                            </TableCell>
                            <TableCell>
                              <div className="text-sm">{lesson.title}</div>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline">{conceptsCount}</Badge>
                            </TableCell>
                            <TableCell>
                              {getStatusBadge(topic.status || 'incomplete')}
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex items-center justify-end gap-2">
                                <Button 
                                  variant="ghost" 
                                  size="sm"
                                  onClick={() => setEditingTopic(topic)}
                                  disabled={subjectOverview.status === 'published'}
                                >
                                  <Edit3 className="w-4 h-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </TabsContent>

              {/* Concepts Tab */}
              <TabsContent value="concepts" className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">Concepts</h3>
                  <Button 
                    onClick={() => {
                      // Find first topic to use for creation
                      const firstTopic = allTopics[0];
                      if (firstTopic) {
                        setCreateConceptTopicId(firstTopic.topic.id);
                        setEditingConcept(null);
                      }
                    }}
                    disabled={subjectOverview.status === 'published' || allTopics.length === 0}
                    title={allTopics.length === 0 ? 'Create a topic first' : subjectOverview.status === 'published' ? 'Unpublish subject to enable adding concepts' : 'Add new concept'}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add Concept
                  </Button>
                </div>

                {/* Filters */}
                <div className="flex items-center gap-4">
                  <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input
                      placeholder="Search concepts..."
                      value={conceptsSearchQuery}
                      onChange={(e) => setConceptsSearchQuery(e.target.value)}
                      className="pl-9"
                    />
                  </div>
                  <Select value={conceptsFilterLesson} onValueChange={setConceptsFilterLesson}>
                    <SelectTrigger className="w-[200px]">
                      <SelectValue placeholder="Filter by lesson" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Lessons</SelectItem>
                      {subjectOverview.lessons.map(lesson => (
                        <SelectItem key={lesson.lesson.id} value={lesson.lesson.id}>
                          {lesson.lesson.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select value={conceptsFilterTopic} onValueChange={setConceptsFilterTopic}>
                    <SelectTrigger className="w-[200px]">
                      <SelectValue placeholder="Filter by topic" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Topics</SelectItem>
                      {allTopics.map(({ topic }) => (
                        <SelectItem key={topic.id} value={topic.id}>
                          {topic.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select value={conceptsFilterStatus} onValueChange={setConceptsFilterStatus}>
                    <SelectTrigger className="w-[200px]">
                      <SelectValue placeholder="Filter by status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="incomplete">Incomplete</SelectItem>
                      <SelectItem value="active">Active</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Concepts Table */}
                {isLoadingConcepts ? (
                  <div className="text-center py-8">
                    <Loader2 className="w-8 h-8 animate-spin mx-auto text-gray-400" />
                    <p className="text-gray-600 mt-2">Loading concepts...</p>
                  </div>
                ) : (
                  <div className="border rounded-lg">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Concept</TableHead>
                          <TableHead>Topic</TableHead>
                          <TableHead>Lesson</TableHead>
                          <TableHead>Order</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredConcepts.length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                              {allConcepts.length === 0 ? 'No concepts created yet' : 'No concepts match your filters'}
                            </TableCell>
                          </TableRow>
                        ) : (
                          filteredConcepts.map((concept) => {
                            // Find topic and lesson for this concept
                            let topicTitle = 'Unknown Topic';
                            let lessonTitle = 'Unknown Lesson';
                            if (subjectOverview) {
                              for (const lessonContent of subjectOverview.lessons) {
                                for (const topicContent of lessonContent.topics) {
                                  if (topicContent.topic.id === concept.topicId) {
                                    topicTitle = topicContent.topic.title;
                                    lessonTitle = lessonContent.lesson.title;
                                    break;
                                  }
                                }
                              }
                            }

                            return (
                              <TableRow key={concept.id}>
                                <TableCell>
                                  <div className="font-medium">{concept.title}</div>
                                </TableCell>
                                <TableCell>
                                  <div className="text-sm">{topicTitle}</div>
                                </TableCell>
                                <TableCell>
                                  <div className="text-sm">{lessonTitle}</div>
                                </TableCell>
                                <TableCell>
                                  <Badge variant="outline">{concept.order}</Badge>
                                </TableCell>
                                <TableCell>
                                  {getStatusBadge(concept.status || 'incomplete')}
                                </TableCell>
                                <TableCell className="text-right">
                                  <div className="flex items-center justify-end gap-2">
                                    <Button 
                                      variant="ghost" 
                                      size="sm"
                                      onClick={() => {
                                        navigate(`/platform-teacher/subjects/${subjectId}/concepts/${concept.id}/ai-content`);
                                      }}
                                      title="View AI Content"
                                    >
                                      <Brain className="w-4 h-4" />
                                    </Button>
                                    <Button 
                                      variant="ghost" 
                                      size="sm"
                                      onClick={() => setEditingConcept(concept)}
                                      disabled={subjectOverview.status === 'published'}
                                    >
                                      <Edit3 className="w-4 h-4" />
                                    </Button>
                                  </div>
                                </TableCell>
                              </TableRow>
                            );
                          })
                        )}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </TabsContent>

              {/* Question Bank Tab */}
              <TabsContent value="questions" className="space-y-4">
                <div className="p-8 text-center text-gray-500">
                  <CheckSquare className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p>Question Bank management</p>
                  <Button 
                    variant="outline" 
                    className="mt-4"
                    onClick={() => navigate('/platform-teacher/questions')}
                  >
                    Go to Question Bank
                  </Button>
                </div>
              </TabsContent>
            </CardContent>
          </Tabs>
        </Card>

        {/* Edit Dialogs */}
        <LessonEditDialog
          open={editingLesson !== null}
          onOpenChange={(open) => {
            if (!open) {
              setEditingLesson(null);
            }
          }}
          lesson={editingLesson}
          subjectId={subjectId}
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
        <TextbookUploadDialog
          open={textbookUploadDialogOpen}
          onOpenChange={setTextbookUploadDialogOpen}
          subjectId={subjectId}
          subjectTitle={subjectOverview.title}
          onUpload={handleTextbookUpload}
          isUploading={isUploadingTextbook}
          existingTextbook={existingTextbook || undefined}
        />

        {/* Content Validation Modal */}
        <ContentValidationModal
          open={validationModalOpen}
          onOpenChange={setValidationModalOpen}
          validation={validateContentMutation.data || subjectManagementOverview?.contentValidation}
          isValidating={isValidatingContent}
          onValidate={() => validateContent(subjectId)}
        />

        {/* Unpublish Dialog */}
        <UnpublishSubjectDialog
          open={unpublishDialogOpen}
          onOpenChange={setUnpublishDialogOpen}
          subjectId={subjectId}
          subjectTitle={subjectOverview.title}
          onUnpublish={handleUnpublish}
          isUnpublishing={isUnpublishing}
          usageInfo={subjectUsageInfo}
          isLoadingUsage={isLoadingUsage}
        />

        {/* AI Processing Loading Dialog */}
        <AIProcessingDialog
          open={processingDialogOpen}
          type={processingType}
        />

      </div>
    </PlatformTeacherLayout>
  );
}

