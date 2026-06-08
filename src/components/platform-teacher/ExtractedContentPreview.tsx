import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { UIExtractedContent } from '@/lib/types/uiModels';
import { BookOpen, AlertCircle, CheckCircle2, FileText, Lightbulb, Loader2, Check, X, RefreshCw } from 'lucide-react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { AIRegenerationDialog, AIRegenerationOptions } from './AIRegenerationDialog';

interface ExtractedContentPreviewProps {
  extractedContent: UIExtractedContent | null;
  isExtracting?: boolean;
  onApprove?: (content: UIExtractedContent) => void;
  onReject?: () => void;
  onRegenerateExplanation?: (conceptTitle: string, options: AIRegenerationOptions) => void;
  onRegenerateAssessment?: (conceptTitle: string, options: AIRegenerationOptions) => void;
  isApproving?: boolean;
  isRegenerating?: boolean;
  showActions?: boolean;
}

export function ExtractedContentPreview({
  extractedContent,
  isExtracting = false,
  onApprove,
  onReject,
  onRegenerateExplanation,
  onRegenerateAssessment,
  isApproving = false,
  isRegenerating = false,
  showActions = true
}: ExtractedContentPreviewProps) {
  const [regenerationDialogOpen, setRegenerationDialogOpen] = useState(false);
  const [regenerationType, setRegenerationType] = useState<'explanation' | 'assessment'>('explanation');
  const [regeneratingConceptTitle, setRegeneratingConceptTitle] = useState<string>('');
  const [regeneratingConceptContent, setRegeneratingConceptContent] = useState<string | string[] | undefined>();

  const handleRegenerateClick = (type: 'explanation' | 'assessment', conceptTitle: string, currentContent?: string | string[]) => {
    setRegenerationType(type);
    setRegeneratingConceptTitle(conceptTitle);
    setRegeneratingConceptContent(currentContent);
    setRegenerationDialogOpen(true);
  };

  const handleRegenerate = (options: AIRegenerationOptions) => {
    if (regenerationType === 'explanation' && onRegenerateExplanation) {
      onRegenerateExplanation(regeneratingConceptTitle, options);
    } else if (regenerationType === 'assessment' && onRegenerateAssessment) {
      onRegenerateAssessment(regeneratingConceptTitle, options);
    }
    setRegenerationDialogOpen(false);
  };

  if (isExtracting) {
    return (
      <Card>
        <CardContent className="p-8">
          <div className="text-center">
            <Loader2 className="w-12 h-12 mx-auto mb-4 text-blue-600 animate-spin" />
            <p className="text-gray-600 font-medium">Extracting content from textbook...</p>
            <p className="text-sm text-gray-500 mt-2">This may take a few minutes</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!extractedContent) {
    return null;
  }

  const hasPlaceholderContent = extractedContent.lessons.some(
    lesson => lesson.title.includes('[AI Service Integration Pending]')
  );

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Extracted Content</CardTitle>
            <CardDescription>
              Content extracted from textbook PDF. Review and approve to import into subject structure.
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={extractedContent.needsManualReview ? 'secondary' : 'default'}>
              {extractedContent.needsManualReview ? 'Needs Review' : 'Ready'}
            </Badge>
            <Badge variant="outline">
              Confidence: {extractedContent.confidence}%
            </Badge>
          </div>
        </div>
        {showActions && onApprove && (
          <div className="flex items-center gap-2 mt-4">
            <Button
              onClick={() => onApprove(extractedContent)}
              disabled={isApproving}
              className="flex-1"
            >
              {isApproving ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Approving...
                </>
              ) : (
                <>
                  <Check className="w-4 h-4 mr-2" />
                  Approve & Import Content
                </>
              )}
            </Button>
            {onReject && (
              <Button
                onClick={onReject}
                disabled={isApproving}
                variant="outline"
              >
                <X className="w-4 h-4 mr-2" />
                Reject
              </Button>
            )}
          </div>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Placeholder Warning */}
        {hasPlaceholderContent && (
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="text-sm">
              <strong>AI Service Integration Pending:</strong> This is placeholder content. 
              Actual extraction will be performed by AI service after integration.
            </AlertDescription>
          </Alert>
        )}

        {/* Extraction Metadata */}
        {extractedContent.extractedAt && (
          <div className="text-sm text-gray-600">
            Extracted: {new Date(extractedContent.extractedAt).toLocaleString()}
          </div>
        )}

        {/* Lessons Accordion */}
        {extractedContent.lessons.length > 0 ? (
          <Accordion type="multiple" className="space-y-2">
            {extractedContent.lessons.map((lesson, lessonIndex) => (
              <AccordionItem key={lessonIndex} value={`lesson-${lessonIndex}`} className="border rounded-lg px-4">
                <AccordionTrigger className="hover:no-underline">
                  <div className="flex items-center gap-3 w-full pr-4">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <BookOpen className="w-5 h-5 text-blue-600" />
                    </div>
                    <div className="flex-1 text-left">
                      <div className="font-medium">{lesson.title}</div>
                      {lesson.description && (
                        <div className="text-sm text-gray-500 mt-1">{lesson.description}</div>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Badge variant="secondary">
                        {lesson.topics.length} {lesson.topics.length === 1 ? 'Topic' : 'Topics'}
                      </Badge>
                      {lesson.confidence > 0 && (
                        <Badge variant="outline">
                          {lesson.confidence}% confidence
                        </Badge>
                      )}
                    </div>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-3 pt-2 pb-4">
                    {lesson.topics.length > 0 ? (
                      <div className="space-y-2 pl-4 border-l-2 border-gray-200">
                        {lesson.topics.map((topic, topicIndex) => (
                          <div key={topicIndex} className="space-y-2">
                            <div className="flex items-center gap-2">
                              <FileText className="w-4 h-4 text-gray-400" />
                              <span className="font-medium text-sm">{topic.title}</span>
                              {topic.confidence > 0 && (
                                <Badge variant="outline" className="text-xs">
                                  {topic.confidence}%
                                </Badge>
                              )}
                            </div>
                            {topic.description && (
                              <p className="text-sm text-gray-600 pl-6">{topic.description}</p>
                            )}
                            
                            {/* Concepts */}
                            {topic.concepts && topic.concepts.length > 0 && (
                              <div className="pl-6 space-y-2 mt-2">
                                {topic.concepts.map((concept, conceptIndex) => (
                                  <div key={conceptIndex} className="border rounded p-3 bg-gray-50">
                                    <div className="flex items-center gap-2 mb-2">
                                      <Lightbulb className="w-4 h-4 text-yellow-600" />
                                      <span className="font-medium text-sm">{concept.title}</span>
                                      {concept.confidence > 0 && (
                                        <Badge variant="outline" className="text-xs">
                                          {concept.confidence}%
                                        </Badge>
                                      )}
                                    </div>
                                    
                                    {/* AI Explanation */}
                                    {concept.aiExplanation && (
                                      <div className="text-sm text-gray-700 mb-2">
                                        <div className="flex items-center justify-between mb-1">
                                          <strong className="text-gray-900">Explanation:</strong>
                                          {onRegenerateExplanation && (
                                            <Button
                                              size="sm"
                                              variant="ghost"
                                              onClick={() => handleRegenerateClick('explanation', concept.title, concept.aiExplanation)}
                                              disabled={isRegenerating}
                                              className="h-6 px-2 text-xs"
                                            >
                                              <RefreshCw className="w-3 h-3 mr-1" />
                                              Regenerate
                                            </Button>
                                          )}
                                        </div>
                                        <p className="mt-1">{concept.aiExplanation}</p>
                                      </div>
                                    )}
                                    
                                    {/* AI Assessment Questions */}
                                    {concept.aiAssessment && concept.aiAssessment.length > 0 && (
                                      <div className="text-sm">
                                        <div className="flex items-center justify-between mb-1">
                                          <strong className="text-gray-900">Assessment Questions:</strong>
                                          {onRegenerateAssessment && (
                                            <Button
                                              size="sm"
                                              variant="ghost"
                                              onClick={() => handleRegenerateClick('assessment', concept.title, concept.aiAssessment)}
                                              disabled={isRegenerating}
                                              className="h-6 px-2 text-xs"
                                            >
                                              <RefreshCw className="w-3 h-3 mr-1" />
                                              Regenerate
                                            </Button>
                                          )}
                                        </div>
                                        <ul className="list-disc list-inside mt-1 space-y-1 text-gray-700">
                                          {concept.aiAssessment.map((question, qIndex) => (
                                            <li key={qIndex}>{question}</li>
                                          ))}
                                        </ul>
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-gray-500 italic pl-4">No topics extracted for this lesson</p>
                    )}
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        ) : (
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              No lessons were extracted from the textbook.
            </AlertDescription>
          </Alert>
        )}

        {/* Action Note */}
        {extractedContent.needsManualReview && (
          <Alert>
            <CheckCircle2 className="h-4 w-4" />
            <AlertDescription className="text-sm">
              Please review the extracted content and make any necessary adjustments before using it.
            </AlertDescription>
          </Alert>
        )}
      </CardContent>

      {/* Regeneration Dialog */}
      <AIRegenerationDialog
        open={regenerationDialogOpen}
        onOpenChange={setRegenerationDialogOpen}
        onRegenerate={handleRegenerate}
        isRegenerating={isRegenerating}
        type={regenerationType}
        conceptTitle={regeneratingConceptTitle}
        currentContent={regeneratingConceptContent}
      />
    </Card>
  );
}

