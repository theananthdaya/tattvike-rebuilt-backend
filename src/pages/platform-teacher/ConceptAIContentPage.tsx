import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { PlatformTeacherLayout } from '@/components/layout/RoleBasedLayouts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, RefreshCw, Check, Lightbulb, Sparkles, HelpCircle, Image as ImageIcon, Loader2, AlertCircle, Edit2, Plus, Trash2, Globe } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  getConceptAIContent,
  regenerateConceptExplanations,
  regenerateConceptExplanationItem,
  regenerateConceptExamples,
  regenerateConceptExampleItem,
  regenerateConceptAssessments,
  regenerateConceptAssessmentItem,
  approveConceptAIContent,
  validateAIContentForApproval,
  updateExplanationItem,
  updateExampleItem,
  updateQuestionItem,
  updateInitialContent,
  addExplanation,
  addExample,
  addAssessment
} from '@/services/subjectContentManagementService';
import { getConceptById } from '@/services/conceptService';
import { mapDbConceptToUIConcept } from '@/lib/utils/dataMappers';
import { UIConceptAIContent, UIConceptAIExplanation, UIConceptAIExample, UIConceptAIAssessmentQuestion } from '@/lib/types/uiModels';
import { AIRegenerationDialog, AIRegenerationOptions } from '@/components/platform-teacher/AIRegenerationDialog';
import { AIContentItemEditDialog } from '@/components/platform-teacher/AIContentItemEditDialog';
import { toast } from 'sonner';
import { processTextWithImages } from '@/lib/utils/markdownUtils';
import { ZoomableImage } from '@/components/ui/zoomable-image';
// Helper function to get language display name
const getLanguageDisplayName = (code: string): string => {
  const languageNames: Record<string, string> = {
    'en': 'English',
    'hi': 'Hindi',
    'ta': 'Tamil',
    'te': 'Telugu',
    'kn': 'Kannada',
    'ml': 'Malayalam',
    'mr': 'Marathi',
    'gu': 'Gujarati',
    'bn': 'Bengali',
    'ur': 'Urdu',
  };
  return languageNames[code] || code.toUpperCase();
};

export function ConceptAIContentPage() {
  const { subjectId, conceptId } = useParams<{ subjectId: string; conceptId: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Local state for AI content - all edits happen here
  const [localAIContent, setLocalAIContent] = useState<UIConceptAIContent | null>(null);
  // Selected language for viewing/editing
  const [selectedLanguage, setSelectedLanguage] = useState<string>('en');

  // Regeneration dialog states
  const [regeneratingItemId, setRegeneratingItemId] = useState<string | null>(null);
  const [regeneratingType, setRegeneratingType] = useState<'explanation' | 'example' | 'assessment' | null>(null);
  const [regenerationDialogOpen, setRegenerationDialogOpen] = useState(false);
  const [regeneratingItem, setRegeneratingItem] = useState<UIConceptAIExplanation | UIConceptAIExample | UIConceptAIAssessmentQuestion | null>(null);
  const [isRegeneratingAll, setIsRegeneratingAll] = useState(false);
  const [isRegeneratingInProgress, setIsRegeneratingInProgress] = useState(false);

  // Edit dialog states
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<UIConceptAIExplanation | UIConceptAIExample | UIConceptAIAssessmentQuestion | null>(null);
  const [editingType, setEditingType] = useState<'explanation' | 'example' | 'assessment' | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  // Fetch concept details to get title
  const { data: concept } = useQuery({
    queryKey: ['concept', conceptId],
    queryFn: () => getConceptById(conceptId!),
    enabled: !!conceptId,
  });

  // Fetch initial AI content with language support
  const { data: initialAIContent, isLoading, refetch: refetchContent } = useQuery<UIConceptAIContent>({
    queryKey: ['concept-ai-content', conceptId, selectedLanguage],
    queryFn: () => getConceptAIContent(conceptId!, selectedLanguage),
    enabled: !!conceptId,
  });

  // Initialize local state when data is loaded
  useEffect(() => {
    if (initialAIContent) {
      // Merge new language content with existing content
      setLocalAIContent(prev => {
        if (!prev) return initialAIContent;

        // Merge explanations, examples, and questions for the new language
        return {
          ...prev,
          explanations: {
            ...prev.explanations,
            ...initialAIContent.explanations
          },
          examples: {
            ...prev.examples,
            ...initialAIContent.examples
          },
          assessmentQuestions: {
            ...prev.assessmentQuestions,
            ...initialAIContent.assessmentQuestions
          },
          images: {
            ...prev.images,
            ...initialAIContent.images
          },
          supportedLanguages: Array.from(new Set([
            ...(prev.supportedLanguages || []),
            ...(initialAIContent.supportedLanguages || [])
          ])),
          status: prev.status // Keep existing status
        };
      });
    }
  }, [initialAIContent]);

  // Get content for selected language
  const getCurrentLanguageContent = () => {
    if (!localAIContent) return { explanations: [], examples: [], assessmentQuestions: [], images: [] };
    return {
      explanations: localAIContent.explanations[selectedLanguage] || [],
      examples: localAIContent.examples[selectedLanguage] || [],
      assessmentQuestions: localAIContent.assessmentQuestions[selectedLanguage] || [],
      images: localAIContent.images[selectedLanguage] || [],
    };
  };

  const currentContent = getCurrentLanguageContent();

  // Validation result based on local state (for selected language)
  const validationResult = localAIContent ? validateAIContentForApproval(localAIContent, selectedLanguage) : null;

  // Approve mutation - validates and saves entire content
  const approveMutation = useMutation({
    mutationFn: (content: UIConceptAIContent) => approveConceptAIContent(conceptId!, content),
    onSuccess: (approvedContent) => {
      toast.success('AI content approved and saved successfully');
      setLocalAIContent(approvedContent);
      queryClient.invalidateQueries({ queryKey: ['concept-ai-content', conceptId] });
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to approve content');
    },
  });

  const handleApprove = async () => {
    if (!localAIContent) return;

    // Check if already approved
    if (localAIContent.status === 'Approved') {
      toast.info('Content is already approved');
      return;
    }

    // Approve mutation will validate and save
    approveMutation.mutate(localAIContent);
  };

  // Local state update handlers - work with selected language
  const handleUpdateExplanation = (explanationId: string, updates: Partial<UIConceptAIExplanation>) => {
    if (!localAIContent) return;
    const langExplanations = localAIContent.explanations[selectedLanguage] || [];
    setLocalAIContent({
      ...localAIContent,
      explanations: {
        ...localAIContent.explanations,
        [selectedLanguage]: langExplanations.map(exp =>
          exp.id === explanationId ? { ...exp, ...updates } : exp
        )
      }
    });
  };

  const handleUpdateExample = (exampleId: string, updates: Partial<UIConceptAIExample>) => {
    if (!localAIContent) return;
    const langExamples = localAIContent.examples[selectedLanguage] || [];
    setLocalAIContent({
      ...localAIContent,
      examples: {
        ...localAIContent.examples,
        [selectedLanguage]: langExamples.map(exp =>
          exp.id === exampleId ? { ...exp, ...updates } : exp
        )
      }
    });
  };

  const handleUpdateQuestion = (questionId: string, updates: Partial<UIConceptAIAssessmentQuestion>) => {
    if (!localAIContent) return;
    const langQuestions = localAIContent.assessmentQuestions[selectedLanguage] || [];
    setLocalAIContent({
      ...localAIContent,
      assessmentQuestions: {
        ...localAIContent.assessmentQuestions,
        [selectedLanguage]: langQuestions.map(q =>
          q.id === questionId ? { ...q, ...updates } : q
        )
      }
    });
  };

  const handleAddExplanation = (explanation: UIConceptAIExplanation) => {
    if (!localAIContent) return;
    const langExplanations = localAIContent.explanations[selectedLanguage] || [];
    setLocalAIContent({
      ...localAIContent,
      explanations: {
        ...localAIContent.explanations,
        [selectedLanguage]: [...langExplanations, {
          ...explanation,
          id: explanation.id || `exp-${Date.now()}`
        }]
      }
    });
  };

  const handleAddExample = (example: UIConceptAIExample) => {
    if (!localAIContent) return;
    const langExamples = localAIContent.examples[selectedLanguage] || [];
    setLocalAIContent({
      ...localAIContent,
      examples: {
        ...localAIContent.examples,
        [selectedLanguage]: [...langExamples, {
          ...example,
          id: example.id || `ex-${Date.now()}`
        }]
      }
    });
  };

  const handleAddQuestion = (question: UIConceptAIAssessmentQuestion) => {
    if (!localAIContent) return;
    const langQuestions = localAIContent.assessmentQuestions[selectedLanguage] || [];
    setLocalAIContent({
      ...localAIContent,
      assessmentQuestions: {
        ...localAIContent.assessmentQuestions,
        [selectedLanguage]: [...langQuestions, {
          ...question,
          id: question.id || `q-${Date.now()}`
        }]
      }
    });
  };

  const handleDeleteExplanation = (explanationId: string) => {
    if (!localAIContent) return;
    const langExplanations = localAIContent.explanations[selectedLanguage] || [];
    if (langExplanations.length <= 1) {
      toast.error('Cannot delete. At least 1 explanation is required.');
      return;
    }
    setLocalAIContent({
      ...localAIContent,
      explanations: {
        ...localAIContent.explanations,
        [selectedLanguage]: langExplanations.filter(exp => exp.id !== explanationId)
      }
    });
  };

  const handleDeleteExample = (exampleId: string) => {
    if (!localAIContent) return;
    const langExamples = localAIContent.examples[selectedLanguage] || [];
    if (langExamples.length <= 2) {
      toast.error('Cannot delete. At least 2 examples are required.');
      return;
    }
    setLocalAIContent({
      ...localAIContent,
      examples: {
        ...localAIContent.examples,
        [selectedLanguage]: langExamples.filter(exp => exp.id !== exampleId)
      }
    });
  };

  const handleDeleteQuestion = (questionId: string) => {
    if (!localAIContent) return;
    const langQuestions = localAIContent.assessmentQuestions[selectedLanguage] || [];
    if (langQuestions.length <= 3) {
      toast.error('Cannot delete. At least 3 assessment questions are required.');
      return;
    }
    setLocalAIContent({
      ...localAIContent,
      assessmentQuestions: {
        ...localAIContent.assessmentQuestions,
        [selectedLanguage]: langQuestions.filter(q => q.id !== questionId)
      }
    });
  };

  // Regeneration handlers - update local state after regeneration
  const handleRegenerate = async (item: UIConceptAIExplanation | UIConceptAIExample | UIConceptAIAssessmentQuestion, type: 'explanation' | 'example' | 'assessment') => {
    setRegeneratingItem(item);
    setRegeneratingType(type);
    setIsRegeneratingAll(false);
    setRegenerationDialogOpen(true);
  };

  const handleRegenerateAll = async (type: 'explanation' | 'example' | 'assessment') => {
    setRegeneratingItem(null);
    setRegeneratingType(type);
    setIsRegeneratingAll(true);
    setRegenerationDialogOpen(true);
  };

  const handleRegenerateConfirm = async (options: AIRegenerationOptions) => {
    if (!conceptId || !regeneratingType || !localAIContent) return;

    try {
      setIsRegeneratingInProgress(true);
      let updatedContent: UIConceptAIContent;

      if (isRegeneratingAll) {
        // Regenerate all items of a type
        if (regeneratingType === 'explanation') {
          updatedContent = await regenerateConceptExplanations(conceptId, options);
        } else if (regeneratingType === 'example') {
          updatedContent = await regenerateConceptExamples(conceptId, options);
        } else {
          updatedContent = await regenerateConceptAssessments(conceptId, options);
        }
      } else {
        // Regenerate single item
        if (!regeneratingItem) return;
        setRegeneratingItemId(regeneratingItem.id);

        if (regeneratingType === 'explanation') {
          updatedContent = await regenerateConceptExplanationItem(conceptId, regeneratingItem.id, options);
        } else if (regeneratingType === 'example') {
          updatedContent = await regenerateConceptExampleItem(conceptId, regeneratingItem.id, options);
        } else {
          updatedContent = await regenerateConceptAssessmentItem(conceptId, regeneratingItem.id, options);
        }
      }

      // Update local state with regenerated content
      setLocalAIContent(updatedContent);
      toast.success('Content regenerated successfully');
    } catch (error) {
      console.error('Failed to regenerate:', error);
      toast.error('Failed to regenerate content');
    } finally {
      setRegeneratingItemId(null);
      setIsRegeneratingInProgress(false);
      setIsRegeneratingAll(false);
      setRegenerationDialogOpen(false);
      setRegeneratingItem(null);
      setRegeneratingType(null);
    }
  };

  // Edit handlers
  const handleEdit = (item: UIConceptAIExplanation | UIConceptAIExample | UIConceptAIAssessmentQuestion, type: 'explanation' | 'example' | 'assessment') => {
    setEditingItem(item);
    setEditingType(type);
    setIsCreating(false);
    setEditDialogOpen(true);
  };

  const handleAdd = (type: 'explanation' | 'example' | 'assessment') => {
    setEditingItem(null);
    setEditingType(type);
    setIsCreating(true);
    setEditDialogOpen(true);
  };

  const handleSaveItem = async (item: UIConceptAIExplanation | UIConceptAIExample | UIConceptAIAssessmentQuestion) => {
    if (!editingType || !localAIContent || !conceptId) return;

    try {
      if (isCreating) {
        // Creating new items - call add endpoints
        if (editingType === 'explanation') {
          const explanation = item as UIConceptAIExplanation;
          
          // Call add-explanation endpoint
          await addExplanation(
            conceptId,
            selectedLanguage,
            [explanation.text] // Backend expects array of strings
          );
          
          toast.success('Explanation added successfully');
        } else if (editingType === 'example') {
          const example = item as UIConceptAIExample;
          
          // Call add-example endpoint
          await addExample(
            conceptId,
            selectedLanguage,
            example.text
          );
          
          toast.success('Example added successfully');
        } else {
          const question = item as UIConceptAIAssessmentQuestion;
          
          // Extract keywords from explanation field (format: "Expected keywords: keyword1, keyword2")
          const keywords = question.explanation?.includes('Expected keywords:')
            ? question.explanation.replace('Expected keywords: ', '').split(', ')
            : [];
          
          // Call add-assessment endpoint
          await addAssessment(
            conceptId,
            selectedLanguage,
            question.text,
            keywords,
            'basic' // Default difficulty - you may want to add this to the UI model
          );
          
          toast.success('Assessment question added successfully');
        }
        
        // Refetch content to get the updated data from backend
        await refetchContent();
      } else {
        // Editing existing items - call PATCH endpoint
        const langContent = getCurrentLanguageContent();

        if (editingType === 'explanation') {
          // Find the index of the explanation being edited
          const index = langContent.explanations.findIndex(exp => exp.id === item.id);
          if (index === -1) {
            throw new Error('Explanation not found');
          }

          const explanation = item as UIConceptAIExplanation;

          // Check if it's the initial explanation (index 0) or additional (index > 0)
          if (index === 0) {
            // Initial Explanation: Use field endpoint
            // Field: preloaded_interactions.initial_presentation.{language}.explanation
            // (Assuming this is the correct field path based on generic structure)
            const fieldPath = `preloaded_interactions.initial_presentation.${selectedLanguage}.explanation`;

            await updateInitialContent(
              conceptId,
              fieldPath,
              explanation.text
            );
            toast.success('Initial explanation updated successfully');
          } else {
            // Additional Explanation: Use index endpoint (0-based for additional list)
            // UI Index 1 -> Additional Index 0
            const additionalIndex = index - 1;

            await updateExplanationItem(
              conceptId,
              additionalIndex,
              selectedLanguage,
              [explanation.text] // Backend expects array of strings for additional explanations
            );
            toast.success('Additional explanation updated successfully');
          }

          // Update local state
          handleUpdateExplanation(item.id, item as Partial<UIConceptAIExplanation>);

        } else if (editingType === 'example') {
          // Find the index of the example being edited
          const index = langContent.examples.findIndex(ex => ex.id === item.id);
          if (index === -1) {
            throw new Error('Example not found');
          }

          const example = item as UIConceptAIExample;

          // Check if it's the initial example (index 0) or additional (index > 0)
          if (index === 0) {
            // Initial Example: Use field endpoint
            // Field: preloaded_interactions.initial_presentation.{language}.examples
            const fieldPath = `preloaded_interactions.initial_presentation.${selectedLanguage}.examples`;

            await updateInitialContent(
              conceptId,
              fieldPath,
              example.text
            );
            toast.success('Initial example updated successfully');
          } else {
            // Additional Example: Use index endpoint (0-based for additional list)
            // UI Index 1 -> Additional Index 0
            const additionalIndex = index - 1;

            await updateExampleItem(
              conceptId,
              additionalIndex,
              selectedLanguage,
              example.text
            );
            toast.success('Additional example updated successfully');
          }

          // Update local state
          handleUpdateExample(item.id, item as Partial<UIConceptAIExample>);

        } else {
          // Find the index of the question being edited
          const index = langContent.assessmentQuestions.findIndex(q => q.id === item.id);
          if (index === -1) {
            throw new Error('Question not found');
          }

          // Call PATCH endpoint
          const question = item as UIConceptAIAssessmentQuestion;
          // Extract keywords from explanation field (format: "Expected keywords: keyword1, keyword2")
          const keywords = question.explanation?.includes('Expected keywords:')
            ? question.explanation.replace('Expected keywords: ', '').split(', ')
            : [];

          await updateQuestionItem(
            conceptId,
            index,
            selectedLanguage,
            question.text,
            keywords,
            'basic' // Default difficulty - you may want to add this to the UI model
          );

          // Update local state
          handleUpdateQuestion(item.id, item as Partial<UIConceptAIAssessmentQuestion>);
          toast.success('Question updated successfully');
        }

        // Refetch content to ensure we have the latest from backend
        await refetchContent();
      }

      setEditDialogOpen(false);
      setEditingItem(null);
      setEditingType(null);
      setIsCreating(false);
    } catch (error) {
      console.error('Failed to save item:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to save item');
    }
  };

  const handleGenerateWithAI = async (options: AIRegenerationOptions) => {
    if (!editingType || !localAIContent) return;

    try {
      setIsRegeneratingInProgress(true);
      let newItem: UIConceptAIExplanation | UIConceptAIExample | UIConceptAIAssessmentQuestion;

      if (editingType === 'explanation') {
        // Generate new explanation - AI service will regenerate for all languages
        const updatedContent = await regenerateConceptExplanations(conceptId!, options);
        const langExplanations = updatedContent.explanations[selectedLanguage] || [];
        newItem = langExplanations[langExplanations.length - 1];
        if (newItem) {
          handleAddExplanation(newItem as UIConceptAIExplanation);
        }
      } else if (editingType === 'example') {
        // Generate new example - AI service will regenerate for all languages
        const updatedContent = await regenerateConceptExamples(conceptId!, options);
        const langExamples = updatedContent.examples[selectedLanguage] || [];
        newItem = langExamples[langExamples.length - 1];
        if (newItem) {
          handleAddExample(newItem as UIConceptAIExample);
        }
      } else {
        // Generate new question - AI service will regenerate for all languages
        const updatedContent = await regenerateConceptAssessments(conceptId!, options);
        const langQuestions = updatedContent.assessmentQuestions[selectedLanguage] || [];
        newItem = langQuestions[langQuestions.length - 1];
        if (newItem) {
          handleAddQuestion(newItem as UIConceptAIAssessmentQuestion);
        }
      }

      setEditDialogOpen(false);
      setEditingItem(null);
      setEditingType(null);
      setIsCreating(false);
      toast.success('AI content generated. Click "Approve Content" to save and approve.');
    } catch (error) {
      console.error('Failed to generate with AI:', error);
      toast.error('Failed to generate content');
      throw error;
    } finally {
      setIsRegeneratingInProgress(false);
    }
  };

  const handleDelete = (itemId: string, type: 'explanation' | 'example' | 'assessment') => {
    if (!confirm(`Are you sure you want to delete this ${type}?`)) return;

    if (type === 'explanation') {
      handleDeleteExplanation(itemId);
    } else if (type === 'example') {
      handleDeleteExample(itemId);
    } else {
      handleDeleteQuestion(itemId);
    }
    toast.success('Item deleted. Click "Approve Content" to save changes.');
  };

  if (isLoading) {
    return (
      <PlatformTeacherLayout>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
        </div>
      </PlatformTeacherLayout>
    );
  }

  if (!localAIContent) {
    return (
      <PlatformTeacherLayout>
        <div className="p-8 text-center text-gray-500">
          <p>No AI content available for this concept.</p>
        </div>
      </PlatformTeacherLayout>
    );
  }

  return (
    <PlatformTeacherLayout>
      <div className="container mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => navigate(`/platform-teacher/subjects/${subjectId}`)}>
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{concept?.title || 'Concept AI Content'}</h1>
              <p className="text-sm text-gray-600">Review and manage AI-generated content</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {/* Language Selector */}
            {localAIContent.supportedLanguages && localAIContent.supportedLanguages.length > 0 && (
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-gray-500" />
                <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Select language" />
                  </SelectTrigger>
                  <SelectContent>
                    {localAIContent.supportedLanguages.map((lang) => (
                      <SelectItem key={lang} value={lang}>
                        {getLanguageDisplayName(lang)} ({lang.toUpperCase()})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            <Badge variant={localAIContent.status === 'Approved' ? 'default' : 'secondary'} className="px-3 py-1">
              {localAIContent.status}
            </Badge>
            <Button
              variant="default"
              className="bg-green-600 hover:bg-green-700"
              onClick={handleApprove}
              disabled={approveMutation.isPending || localAIContent.status === 'Approved' || !validationResult?.isValid}
            >
              {approveMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Approving...
                </>
              ) : (
                <>
                  <Check className="w-4 h-4 mr-2" />
                  Approve Content
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Validation Errors */}
        {validationResult && !validationResult.isValid && (
          <Card className="border-red-200 bg-red-50">
            <CardContent className="pt-6">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-600 mt-0.5" />
                <div className="flex-1">
                  <h3 className="font-semibold text-red-900 mb-2">Content cannot be approved</h3>
                  <ul className="list-disc list-inside space-y-1 text-sm text-red-800">
                    {validationResult.errors.map((error, index) => (
                      <li key={index}>{error}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Overview */}
        <Card>
          <CardHeader>
            <CardTitle>AI-Generated Content Overview - {getLanguageDisplayName(selectedLanguage)}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4">
              <div className={`text-center p-4 rounded-lg ${currentContent.explanations.length >= 1 ? 'bg-blue-50' : 'bg-red-50'}`}>
                <p className={`text-2xl font-bold ${currentContent.explanations.length >= 1 ? 'text-blue-600' : 'text-red-600'}`}>
                  {currentContent.explanations.length}
                </p>
                <p className="text-sm text-gray-600">Explanations</p>
                <p className="text-xs text-gray-500 mt-1">Required: 1</p>
              </div>
              <div className={`text-center p-4 rounded-lg ${currentContent.examples.length >= 2 ? 'bg-purple-50' : 'bg-red-50'}`}>
                <p className={`text-2xl font-bold ${currentContent.examples.length >= 2 ? 'text-purple-600' : 'text-red-600'}`}>
                  {currentContent.examples.length}
                </p>
                <p className="text-sm text-gray-600">Examples</p>
                <p className="text-xs text-gray-500 mt-1">Required: 2</p>
              </div>
              <div className={`text-center p-4 rounded-lg ${currentContent.assessmentQuestions.length >= 5 ? 'bg-orange-50' : 'bg-red-50'}`}>
                <p className={`text-2xl font-bold ${currentContent.assessmentQuestions.length >= 3 ? 'text-orange-600' : 'text-red-600'}`}>
                  {currentContent.assessmentQuestions.length}
                </p>
                <p className="text-sm text-gray-600">Assessment Questions</p>
                <p className="text-xs text-gray-500 mt-1">Required: 3</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Explanations Section */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="w-5 h-5 text-yellow-600" />
                Explanations
                {currentContent.explanations.length < 1 && (
                  <Badge variant="destructive" className="ml-2">Minimum: 1</Badge>
                )}
              </CardTitle>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleAdd('explanation')}
                disabled={approveMutation.isPending}
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Explanation
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {currentContent.explanations.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Lightbulb className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                <p>No explanations yet. Add at least 1 explanation to meet requirements.</p>
              </div>
            ) : (
              currentContent.explanations.map((explanation, idx) => (
                <div key={explanation.id} className="border border-gray-200 rounded-lg p-5">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-medium text-gray-700">Explanation {idx + 1}</span>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEdit(explanation, 'explanation')}
                        disabled={approveMutation.isPending}
                        title="Edit explanation"
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRegenerate(explanation, 'explanation')}
                        disabled={regeneratingItemId === explanation.id || approveMutation.isPending || isRegeneratingInProgress}
                        title="Regenerate with AI"
                      >
                        <RefreshCw className={`w-4 h-4 ${regeneratingItemId === explanation.id ? 'animate-spin' : ''}`} />
                      </Button>
                      {currentContent.explanations.length > 1 && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(explanation.id, 'explanation')}
                          disabled={approveMutation.isPending}
                          title="Delete explanation"
                        >
                          <Trash2 className="w-4 h-4 text-red-600" />
                        </Button>
                      )}
                    </div>
                  </div>


                  <div className="prose prose-sm max-w-none">
                    {processTextWithImages(explanation.text, currentContent.images)}
                  </div>
                  {explanation.images.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                      {explanation.images.map((imageUrl, imgIdx) => (
                        <div key={imgIdx} className="w-full h-64 bg-gray-50 rounded-lg flex items-center justify-center border border-gray-100 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                          <ZoomableImage
                            src={imageUrl}
                            alt={`Explanation ${idx + 1} Image ${imgIdx + 1}`}
                            className="w-full h-full"
                            imageClassName="w-full h-full object-contain cursor-zoom-in"
                          />
                        </div>
                      ))}
                    </div>
                  )}

                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Examples Section */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-purple-600" />
                Examples
                {currentContent.examples.length < 2 && (
                  <Badge variant="destructive" className="ml-2">Minimum: 2</Badge>
                )}
              </CardTitle>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleAdd('example')}
                  disabled={approveMutation.isPending}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Example
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleRegenerateAll('example')}
                  disabled={(isRegeneratingAll && regeneratingType === 'example') || approveMutation.isPending || isRegeneratingInProgress}
                >
                  <RefreshCw className={`w-4 h-4 mr-2 ${isRegeneratingAll && regeneratingType === 'example' ? 'animate-spin' : ''}`} />
                  Regenerate All
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {currentContent.examples.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Sparkles className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                <p>No examples yet. Add at least 2 examples to meet requirements.</p>
              </div>
            ) : (
              currentContent.examples.map((example, idx) => (
                <div key={example.id} className="border border-gray-200 rounded-lg p-5">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-medium text-gray-700">Example {idx + 1}</span>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEdit(example, 'example')}
                        disabled={approveMutation.isPending}
                        title="Edit example"
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRegenerate(example, 'example')}
                        disabled={regeneratingItemId === example.id || approveMutation.isPending || isRegeneratingInProgress}
                        title="Regenerate with AI"
                      >
                        <RefreshCw className={`w-4 h-4 ${regeneratingItemId === example.id ? 'animate-spin' : ''}`} />
                      </Button>
                      {currentContent.examples.length > 2 && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(example.id, 'example')}
                          disabled={approveMutation.isPending}
                          title="Delete example"
                        >
                          <Trash2 className="w-4 h-4 text-red-600" />
                        </Button>
                      )}
                    </div>
                  </div>
                  <div className="prose prose-sm max-w-none">
                    {processTextWithImages(example.text, currentContent.images)}
                  </div>
                  {example.images.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                      {example.images.map((imageUrl, imgIdx) => (
                        <div key={imgIdx} className="w-full h-64 bg-gray-50 rounded-lg flex items-center justify-center border border-gray-100 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                          <ZoomableImage
                            src={imageUrl}
                            alt={`Example ${idx + 1} Image ${imgIdx + 1}`}
                            className="w-full h-full"
                            imageClassName="w-full h-full object-contain cursor-zoom-in"
                          />
                        </div>
                      ))}
                    </div>
                  )}

                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Assessment Questions Section */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-orange-600" />
                Assessment Questions
                {currentContent.assessmentQuestions.length < 3 && (
                  <Badge variant="destructive" className="ml-2">Minimum: 3</Badge>
                )}
              </CardTitle>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleAdd('assessment')}
                  disabled={approveMutation.isPending}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Question
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleRegenerateAll('assessment')}
                  disabled={(isRegeneratingAll && regeneratingType === 'assessment') || approveMutation.isPending || isRegeneratingInProgress}
                >
                  <RefreshCw className={`w-4 h-4 mr-2 ${isRegeneratingAll && regeneratingType === 'assessment' ? 'animate-spin' : ''}`} />
                  Regenerate All
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {currentContent.assessmentQuestions.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <HelpCircle className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                <p>No assessment questions yet. Add at least 3 questions to meet requirements.</p>
              </div>
            ) : (
              currentContent.assessmentQuestions.map((question, idx) => (
                <div key={question.id} className="border border-gray-200 rounded-lg p-5">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-medium text-gray-700">Question {idx + 1}</span>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEdit(question, 'assessment')}
                        disabled={approveMutation.isPending}
                        title="Edit question"
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRegenerate(question, 'assessment')}
                        disabled={regeneratingItemId === question.id || approveMutation.isPending || isRegeneratingInProgress}
                        title="Regenerate with AI"
                      >
                        <RefreshCw className={`w-4 h-4 ${regeneratingItemId === question.id ? 'animate-spin' : ''}`} />
                      </Button>
                      {currentContent.assessmentQuestions.length > 3 && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(question.id, 'assessment')}
                          disabled={approveMutation.isPending}
                          title="Delete question"
                        >
                          <Trash2 className="w-4 h-4 text-red-600" />
                        </Button>
                      )}
                    </div>
                  </div>
                  <div className="prose prose-sm max-w-none mb-4">
                    {processTextWithImages(question.text, currentContent.images)}
                  </div>
                  {question.images.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                      {question.images.map((imageUrl, imgIdx) => (
                        <div key={imgIdx} className="w-full h-64 bg-gray-50 rounded-lg flex items-center justify-center border border-gray-100 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                          <ZoomableImage
                            src={imageUrl}
                            alt={`Question ${idx + 1} Image ${imgIdx + 1}`}
                            className="w-full h-full"
                            imageClassName="w-full h-full object-contain cursor-zoom-in"
                          />
                        </div>
                      ))}
                    </div>
                  )}
                  {question.explanation && (
                    <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                      <p className="text-sm font-medium text-gray-700 mb-1">Explanation:</p>
                      <p className="text-sm text-gray-600">{question.explanation}</p>
                    </div>
                  )}
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Regeneration Dialog */}
        <AIRegenerationDialog
          open={regenerationDialogOpen}
          onOpenChange={(open) => {
            if (!isRegeneratingInProgress && !regeneratingItemId) {
              setRegenerationDialogOpen(open);
              if (!open) {
                setIsRegeneratingAll(false);
                setRegeneratingItem(null);
                setRegeneratingType(null);
              }
            }
          }}
          onRegenerate={handleRegenerateConfirm}
          isRegenerating={isRegeneratingInProgress || regeneratingItemId !== null}
          type={regeneratingType === 'assessment' ? 'assessment' : regeneratingType === 'example' ? 'example' : 'explanation'}
          conceptTitle={concept?.title || 'Concept'}
          currentContent={
            isRegeneratingAll
              ? (regeneratingType === 'assessment'
                ? localAIContent?.assessmentQuestions[selectedLanguage]?.map(q => q.text)
                : regeneratingType === 'example'
                  ? localAIContent?.examples[selectedLanguage]?.map(e => e.text)
                  : localAIContent?.explanations[selectedLanguage]?.map(e => e.text))
              : regeneratingItem
                ? (regeneratingItem as any).text
                : undefined
          }
        />

        {/* Edit/Create Dialog */}
        {editingType && (
          <AIContentItemEditDialog
            open={editDialogOpen}
            onOpenChange={setEditDialogOpen}
            type={editingType}
            item={editingItem}
            isCreating={isCreating}
            onSave={handleSaveItem}
            onGenerateWithAI={isCreating ? handleGenerateWithAI : undefined}
            isGenerating={isRegeneratingInProgress}
            conceptTitle={concept?.title || 'Concept'}
          />
        )}
      </div>
    </PlatformTeacherLayout>
  );
}
