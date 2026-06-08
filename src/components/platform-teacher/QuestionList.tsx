import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { UIQuestion } from '@/lib/types/uiModels';
import { Edit, Trash2, Search, Filter } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface QuestionListProps {
  questions: UIQuestion[];
  isLoading?: boolean;
  onEdit: (question: UIQuestion) => void;
  onDelete: (questionId: string) => void;
  isDeleting?: boolean;
}

export function QuestionList({ 
  questions, 
  isLoading = false, 
  onEdit, 
  onDelete,
  isDeleting = false
}: QuestionListProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterTopic, setFilterTopic] = useState<string>('all');
  const [filterMarkCategory, setFilterMarkCategory] = useState<string>('all');
  const [filterType, setFilterType] = useState<string>('all');
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [questionToDelete, setQuestionToDelete] = useState<string | null>(null);

  // Get unique topics for filter
  const topics = useMemo(() => {
    const topicSet = new Set<string>();
    questions.forEach(q => {
      if (q.topicTitle) {
        topicSet.add(q.topicTitle);
      }
    });
    return Array.from(topicSet).sort();
  }, [questions]);

  // Filter questions
  const filteredQuestions = useMemo(() => {
    return questions.filter(q => {
      // Search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        if (!q.text.toLowerCase().includes(query) && 
            !(q.explanation && q.explanation.toLowerCase().includes(query))) {
          return false;
        }
      }

      // Topic filter
      if (filterTopic !== 'all' && q.topicTitle !== filterTopic) {
        return false;
      }

      // Mark category filter
      if (filterMarkCategory !== 'all' && q.markCategory.toString() !== filterMarkCategory) {
        return false;
      }

      // Type filter
      if (filterType !== 'all' && q.type !== filterType) {
        return false;
      }

      return true;
    });
  }, [questions, searchQuery, filterTopic, filterMarkCategory, filterType]);

  const handleDeleteClick = (questionId: string) => {
    setQuestionToDelete(questionId);
    setDeleteConfirmOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (questionToDelete) {
      onDelete(questionToDelete);
      setDeleteConfirmOpen(false);
      setQuestionToDelete(null);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="text-center py-8 text-muted-foreground">Loading questions...</div>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="space-y-4">
        <div className="text-center py-8 text-muted-foreground">
          <p className="text-lg font-medium mb-2">No questions found</p>
          <p className="text-sm">Create your first question to get started.</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-4">
        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Filter className="w-4 h-4" />
              Filters
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search questions..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>

              {/* Topic Filter */}
              <Select value={filterTopic} onValueChange={setFilterTopic}>
                <SelectTrigger>
                  <SelectValue placeholder="All Topics" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Topics</SelectItem>
                  {topics.map(topic => (
                    <SelectItem key={topic} value={topic}>
                      {topic}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Mark Category Filter */}
              <Select value={filterMarkCategory} onValueChange={setFilterMarkCategory}>
                <SelectTrigger>
                  <SelectValue placeholder="All Marks" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Marks</SelectItem>
                  <SelectItem value="1">1 Mark</SelectItem>
                  <SelectItem value="2">2 Marks</SelectItem>
                  <SelectItem value="5">5 Marks</SelectItem>
                  <SelectItem value="10">10 Marks</SelectItem>
                  <SelectItem value="15">15 Marks</SelectItem>
                </SelectContent>
              </Select>

              {/* Type Filter */}
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger>
                  <SelectValue placeholder="All Types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="mcq">MCQ</SelectItem>
                  <SelectItem value="text">Text</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Results Count */}
        <div className="text-sm text-muted-foreground">
          Showing {filteredQuestions.length} of {questions.length} questions
        </div>

        {/* Questions List */}
        <div className="space-y-4">
          {filteredQuestions.map(question => (
            <Card key={question.id}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 space-y-3">
                    {/* Question Header */}
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge variant="outline">{question.type.toUpperCase()}</Badge>
                      <Badge variant="secondary">{question.markCategory} Mark{question.markCategory > 1 ? 's' : ''}</Badge>
                      {question.topicTitle && (
                        <Badge variant="outline" className="text-xs">
                          {question.topicTitle}
                        </Badge>
                      )}
                      {question.questionCategory && (
                        <Badge variant="outline" className="text-xs">
                          {question.questionCategory}
                        </Badge>
                      )}
                    </div>

                    {/* Question Text */}
                    <div>
                      <p className="text-base font-medium">{question.text}</p>
                    </div>

                    {/* MCQ Options */}
                    {question.type === 'mcq' && question.options && question.options.length > 0 && (
                      <div className="space-y-2 pl-4">
                        {question.options.map((option, index) => (
                          <div 
                            key={index} 
                            className={`text-sm ${index === question.correctOption ? 'font-semibold text-green-700' : 'text-muted-foreground'}`}
                          >
                            {String.fromCharCode(65 + index)}. {option}
                            {index === question.correctOption && ' ✓'}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Text Answer Preview */}
                    {question.type === 'text' && question.correctAnswer && (
                      <div className="pl-4 border-l-2 border-muted">
                        <p className="text-sm font-medium text-muted-foreground mb-1">Sample Answer:</p>
                        <p className="text-sm">{question.correctAnswer}</p>
                      </div>
                    )}

                    {/* Explanation */}
                    {question.explanation && (
                      <div className="pl-4 border-l-2 border-blue-200 bg-blue-50 p-3 rounded">
                        <p className="text-sm font-medium text-blue-900 mb-1">Explanation:</p>
                        <p className="text-sm text-blue-800">{question.explanation}</p>
                      </div>
                    )}

                    {/* Missing Info Warning */}
                    {!question.explanation && (
                      <div className="text-xs text-orange-600">
                        ⚠️ Explanation missing
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onEdit(question)}
                      disabled={isDeleting}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDeleteClick(question.id)}
                      disabled={isDeleting}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredQuestions.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            <p className="text-lg font-medium mb-2">No questions match your filters</p>
            <p className="text-sm">Try adjusting your search or filter criteria.</p>
          </div>
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Question</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this question? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              disabled={isDeleting}
              className="bg-red-600 hover:bg-red-700"
            >
              {isDeleting ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

