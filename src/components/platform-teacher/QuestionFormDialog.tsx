import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { UIQuestion, UIQuestionCreateRequest, UIQuestionUpdateRequest, UITopic } from '@/lib/types/uiModels';
import { getTopicsByBoardSubjectId } from '@/services/topicService';

interface QuestionFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  question: UIQuestion | null; // null for create mode
  subjectId: string; // Required for fetching topics
  onCreate?: (request: UIQuestionCreateRequest) => void;
  onSave: (questionId: string, request: UIQuestionUpdateRequest) => void;
  isSaving?: boolean;
}

export function QuestionFormDialog({ 
  open, 
  onOpenChange, 
  question, 
  subjectId,
  onCreate, 
  onSave, 
  isSaving = false 
}: QuestionFormDialogProps) {
  const isCreateMode = !question;
  const [topics, setTopics] = useState<UITopic[]>([]);
  const [loadingTopics, setLoadingTopics] = useState(false);
  const [formData, setFormData] = useState({
    topicId: '',
    text: '',
    type: 'mcq' as 'text' | 'mcq',
    markCategory: 1,
    options: ['', '', '', ''] as string[],
    correctOption: 0,
    correctAnswer: '',
    explanation: '',
    questionCategory: ''
  });

  // Load topics when dialog opens
  useEffect(() => {
    if (open && subjectId) {
      setLoadingTopics(true);
      getTopicsByBoardSubjectId(subjectId)
        .then(topics => {
          setTopics(topics);
          if (topics.length > 0 && !question) {
            // In create mode, set first topic as default
            setFormData(prev => ({ ...prev, topicId: topics[0].id }));
          }
        })
        .catch(error => {
          console.error('Error loading topics:', error);
        })
        .finally(() => {
          setLoadingTopics(false);
        });
    }
  }, [open, subjectId, question]);

  // Initialize form data when question changes or dialog opens
  useEffect(() => {
    if (question) {
      // Edit mode: populate with question data
      setFormData({
        topicId: question.topicId,
        text: question.text || '',
        type: question.type,
        markCategory: question.markCategory,
        options: question.options && question.options.length > 0 
          ? [...question.options, ...Array(4 - question.options.length).fill('')].slice(0, 4)
          : ['', '', '', ''],
        correctOption: question.correctOption ?? 0,
        correctAnswer: question.correctAnswer || '',
        explanation: question.explanation || '',
        questionCategory: question.questionCategory || ''
      });
    } else if (open && isCreateMode) {
      // Create mode: reset form
      setFormData({
        topicId: topics.length > 0 ? topics[0].id : '',
        text: '',
        type: 'mcq',
        markCategory: 1,
        options: ['', '', '', ''],
        correctOption: 0,
        correctAnswer: '',
        explanation: '',
        questionCategory: ''
      });
    }
  }, [question, open, isCreateMode, topics]);

  const handleOptionChange = (index: number, value: string) => {
    const newOptions = [...formData.options];
    newOptions[index] = value;
    setFormData(prev => ({ ...prev, options: newOptions }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (isCreateMode) {
      // Create mode
      if (!onCreate) return;
      
      const request: UIQuestionCreateRequest = {
        topicId: formData.topicId,
        text: formData.text.trim(),
        type: formData.type,
        markCategory: formData.markCategory,
        explanation: formData.explanation.trim() || undefined,
        questionCategory: formData.questionCategory.trim() || undefined
      };

      if (formData.type === 'mcq') {
        const validOptions = formData.options.filter(opt => opt.trim() !== '');
        if (validOptions.length < 2) {
          alert('MCQ questions must have at least 2 options');
          return;
        }
        if (formData.correctOption < 0 || formData.correctOption >= validOptions.length) {
          alert('Please select a valid correct option');
          return;
        }
        request.options = validOptions;
        request.correctOption = formData.correctOption;
      } else {
        if (!formData.correctAnswer.trim()) {
          alert('Text questions must have a correct answer');
          return;
        }
        request.correctAnswer = formData.correctAnswer.trim();
      }

      onCreate(request);
    } else {
      // Edit mode
      if (!question) return;
      
      const request: UIQuestionUpdateRequest = {
        text: formData.text.trim(),
        type: formData.type,
        markCategory: formData.markCategory,
        explanation: formData.explanation.trim() || undefined,
        questionCategory: formData.questionCategory.trim() || undefined
      };

      if (formData.topicId !== question.topicId) {
        request.topicId = formData.topicId;
      }

      if (formData.type === 'mcq') {
        const validOptions = formData.options.filter(opt => opt.trim() !== '');
        if (validOptions.length < 2) {
          alert('MCQ questions must have at least 2 options');
          return;
        }
        if (formData.correctOption < 0 || formData.correctOption >= validOptions.length) {
          alert('Please select a valid correct option');
          return;
        }
        request.options = validOptions;
        request.correctOption = formData.correctOption;
      } else {
        if (!formData.correctAnswer.trim()) {
          alert('Text questions must have a correct answer');
          return;
        }
        request.correctAnswer = formData.correctAnswer.trim();
      }

      onSave(question.id, request);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isCreateMode ? 'Create Question' : 'Edit Question'}</DialogTitle>
          <DialogDescription>
            {isCreateMode 
              ? 'Create a new question for this subject.'
              : 'Update the question details.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Topic Selection */}
          <div className="space-y-2">
            <Label htmlFor="topicId">Topic *</Label>
            <Select
              value={formData.topicId}
              onValueChange={(value) => setFormData(prev => ({ ...prev, topicId: value }))}
              disabled={loadingTopics || isSaving}
            >
              <SelectTrigger>
                <SelectValue placeholder={loadingTopics ? "Loading topics..." : "Select a topic"} />
              </SelectTrigger>
              <SelectContent>
                {topics.map(topic => (
                  <SelectItem key={topic.id} value={topic.id}>
                    {topic.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Question Type */}
          <div className="space-y-2">
            <Label htmlFor="type">Question Type *</Label>
            <Select
              value={formData.type}
              onValueChange={(value: 'text' | 'mcq') => setFormData(prev => ({ ...prev, type: value }))}
              disabled={isSaving}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="mcq">Multiple Choice (MCQ)</SelectItem>
                <SelectItem value="text">Text/Descriptive</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Question Text */}
          <div className="space-y-2">
            <Label htmlFor="text">Question Text *</Label>
            <Textarea
              id="text"
              value={formData.text}
              onChange={(e) => setFormData(prev => ({ ...prev, text: e.target.value }))}
              placeholder="Enter the question text..."
              rows={4}
              required
              disabled={isSaving}
            />
          </div>

          {/* Mark Category */}
          <div className="space-y-2">
            <Label htmlFor="markCategory">Mark Category *</Label>
            <Select
              value={formData.markCategory.toString()}
              onValueChange={(value) => setFormData(prev => ({ ...prev, markCategory: parseInt(value) }))}
              disabled={isSaving}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">1 Mark</SelectItem>
                <SelectItem value="2">2 Marks</SelectItem>
                <SelectItem value="5">5 Marks</SelectItem>
                <SelectItem value="10">10 Marks</SelectItem>
                <SelectItem value="15">15 Marks</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* MCQ Options */}
          {formData.type === 'mcq' && (
            <div className="space-y-3">
              <Label>Options *</Label>
              {formData.options.map((option, index) => (
                <div key={index} className="flex items-center gap-2">
                  <Input
                    value={option}
                    onChange={(e) => handleOptionChange(index, e.target.value)}
                    placeholder={`Option ${index + 1}`}
                    disabled={isSaving}
                  />
                  <input
                    type="radio"
                    name="correctOption"
                    checked={formData.correctOption === index}
                    onChange={() => setFormData(prev => ({ ...prev, correctOption: index }))}
                    disabled={isSaving}
                  />
                  <Label className="text-sm">Correct</Label>
                </div>
              ))}
            </div>
          )}

          {/* Text Answer */}
          {formData.type === 'text' && (
            <div className="space-y-2">
              <Label htmlFor="correctAnswer">Correct Answer *</Label>
              <Textarea
                id="correctAnswer"
                value={formData.correctAnswer}
                onChange={(e) => setFormData(prev => ({ ...prev, correctAnswer: e.target.value }))}
                placeholder="Enter the correct answer or sample answer..."
                rows={3}
                required
                disabled={isSaving}
              />
            </div>
          )}

          {/* Explanation */}
          <div className="space-y-2">
            <Label htmlFor="explanation">Explanation</Label>
            <Textarea
              id="explanation"
              value={formData.explanation}
              onChange={(e) => setFormData(prev => ({ ...prev, explanation: e.target.value }))}
              placeholder="Enter explanation for the answer (optional)..."
              rows={3}
              disabled={isSaving}
            />
          </div>

          {/* Question Category */}
          <div className="space-y-2">
            <Label htmlFor="questionCategory">Question Category</Label>
            <Input
              id="questionCategory"
              value={formData.questionCategory}
              onChange={(e) => setFormData(prev => ({ ...prev, questionCategory: e.target.value }))}
              placeholder="e.g., Easy, Medium, Hard (optional)"
              disabled={isSaving}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isSaving}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSaving || !formData.topicId}>
              {isSaving ? 'Saving...' : (isCreateMode ? 'Create' : 'Save')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

