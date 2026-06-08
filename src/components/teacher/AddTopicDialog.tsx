import React, { useState, useMemo } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  BookOpen, 
  Plus, 
  AlertCircle, 
  Search, 
  ChevronDown, 
  ChevronRight,
  GripVertical,
  X,
  Check,
  List,
  Grid
} from 'lucide-react';
import { useTeacherExamTopicManagement } from '@/hooks/useTeacherExamTopicManagement';
import { AvailableTopicForMapping } from '@/lib/types/uiModels';

interface AddTopicDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  subjectExamId: string;
  boardSubjectId: string;
  examName: string;
  subjectName: string;
}

// Draggable Topic Card Component using native HTML5 drag and drop
function DraggableTopicCard({ 
  topic, 
  isSelected, 
  onSelect, 
  onRemove 
}: { 
  topic: AvailableTopicForMapping; 
  isSelected: boolean;
  onSelect: () => void;
  onRemove: () => void;
}) {
  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData('application/json', JSON.stringify(topic));
    e.dataTransfer.effectAllowed = 'copy';
  };

  const handleDragEnd = (e: React.DragEvent) => {
    e.preventDefault();
  };

  return (
    <Card 
      draggable
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
        isSelected 
          ? 'border-blue-500 bg-blue-50' 
          : 'border-gray-200 hover:border-gray-300'
      }`}
      onClick={onSelect}
    >
      <CardContent className="p-3">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-2 mb-1">
              <div className="cursor-grab active:cursor-grabbing p-1 hover:bg-gray-100 rounded">
                <GripVertical className="h-3 w-3 text-gray-400" />
              </div>
              <h4 className="font-medium text-sm text-gray-900 truncate">
                {topic.title}
              </h4>
              {isSelected && (
                <Check className="h-4 w-4 text-blue-600 flex-shrink-0" />
              )}
            </div>
            <p className="text-xs text-gray-600 truncate">
              {topic.description || 'No description'}
            </p>
          </div>
          {isSelected && (
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                onRemove();
              }}
              className="h-6 w-6 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
            >
              <X className="h-3 w-3" />
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

// Drop Zone Component using native HTML5 drag and drop
function DropZone({ 
  children, 
  onDrop 
}: { 
  children: React.ReactNode; 
  onDrop: (topic: AvailableTopicForMapping) => void;
}) {
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    try {
      const topicData = e.dataTransfer.getData('application/json');
      if (topicData) {
        const topic = JSON.parse(topicData) as AvailableTopicForMapping;
        onDrop(topic);
      }
    } catch (error) {
      console.error('Error parsing dropped topic:', error);
    }
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`min-h-[120px] sm:min-h-[150px] border-2 border-dashed rounded-lg p-3 sm:p-4 transition-colors ${
        isDragOver
          ? 'border-blue-400 bg-blue-50'
          : 'border-gray-300 bg-gray-50'
      }`}
    >
      {children}
    </div>
  );
}

export function AddTopicDialog({
  open,
  onOpenChange,
  subjectExamId,
  boardSubjectId,
  examName,
  subjectName
}: AddTopicDialogProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTopicIds, setSelectedTopicIds] = useState<Set<string>>(new Set());
  const [expandedLessons, setExpandedLessons] = useState<Set<string>>(new Set());
  const [activeTab, setActiveTab] = useState('available');
  
  const {
    availableTopics,
    isLoading: availableTopicsLoading,
    availableTopicsError,
    addTopic,
    isAddingTopic
  } = useTeacherExamTopicManagement(subjectExamId, boardSubjectId);

  // Group topics by lesson
  const topicsByLesson = useMemo(() => {
    if (!availableTopics) return [];
    
    const grouped = availableTopics.reduce((acc, topic) => {
      const lessonKey = topic.lessonTitle;
      if (!acc[lessonKey]) {
        acc[lessonKey] = [];
      }
      acc[lessonKey].push(topic);
      return acc;
    }, {} as Record<string, AvailableTopicForMapping[]>);
    
    return Object.entries(grouped).map(([lessonTitle, topics]) => ({
      lessonTitle,
      topics: topics.filter(topic => 
        topic.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        topic.description?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    })).filter(lesson => lesson.topics.length > 0);
  }, [availableTopics, searchQuery]);

  const handleTopicSelect = (topicId: string) => {
    setSelectedTopicIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(topicId)) {
        newSet.delete(topicId);
      } else {
        newSet.add(topicId);
      }
      return newSet;
    });
  };

  const handleTopicRemove = (topicId: string) => {
    setSelectedTopicIds(prev => {
      const newSet = new Set(prev);
      newSet.delete(topicId);
      return newSet;
    });
  };

  const handleTopicDrop = (topic: AvailableTopicForMapping) => {
    setSelectedTopicIds(prev => new Set([...prev, topic.id]));
  };

  const handleAddSelectedTopics = () => {
    selectedTopicIds.forEach(topicId => {
      addTopic({ boardTopicId: topicId });
    });
    setSelectedTopicIds(new Set());
    onOpenChange(false);
  };

  const handleClearSelection = () => {
    setSelectedTopicIds(new Set());
  };

  const toggleLessonExpansion = (lessonTitle: string) => {
    setExpandedLessons(prev => {
      const newSet = new Set(prev);
      if (newSet.has(lessonTitle)) {
        newSet.delete(lessonTitle);
      } else {
        newSet.add(lessonTitle);
      }
      return newSet;
    });
  };

  const selectedTopics = availableTopics?.filter(topic => selectedTopicIds.has(topic.id)) || [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[95vw] max-w-6xl h-[90vh] max-h-[90vh] flex flex-col p-0 sm:p-0">
        {/* Header - Fixed */}
        <div className="flex-shrink-0 p-4 sm:p-6 border-b">
          <DialogTitle className="text-lg sm:text-xl">Add Topics to Exam</DialogTitle>
          <DialogDescription className="text-sm sm:text-base">
            Select topics from {subjectName} to add to {examName}
          </DialogDescription>
        </div>

        {/* Mobile Layout - Tabs */}
        <div className="block lg:hidden flex-1 min-h-0">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full flex flex-col">
            <div className="flex-shrink-0 p-4 border-b">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="available" className="flex items-center space-x-2">
                  <List className="h-4 w-4" />
                  <span className="hidden sm:inline">Available</span>
                  <Badge variant="secondary" className="ml-1">
                    {availableTopics?.length || 0}
                  </Badge>
                </TabsTrigger>
                <TabsTrigger value="selected" className="flex items-center space-x-2">
                  <Grid className="h-4 w-4" />
                  <span className="hidden sm:inline">Selected</span>
                  <Badge variant="secondary" className="ml-1">
                    {selectedTopics.length}
                  </Badge>
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="available" className="flex-1 min-h-0 flex flex-col p-4">
              {/* Search */}
              <div className="flex-shrink-0 mb-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search topics..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              {/* Topics List */}
              <div className="flex-1 min-h-0 overflow-y-auto">
                {availableTopicsLoading ? (
                  <div className="flex items-center justify-center h-32">
                    <div className="text-lg">Loading available topics...</div>
                  </div>
                ) : availableTopicsError ? (
                  <div className="flex items-center justify-center h-32">
                    <div className="text-lg text-red-600">Error loading topics. Please try again.</div>
                  </div>
                ) : topicsByLesson.length === 0 ? (
                  <div className="text-center py-8">
                    <div className="text-gray-500 mb-4">
                      <AlertCircle className="h-12 w-12 mx-auto mb-2" />
                      <p>No available topics found.</p>
                    </div>
                    <p className="text-sm text-gray-400">
                      {searchQuery ? 'Try adjusting your search.' : 'All topics from this subject may already be mapped to this exam.'}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {topicsByLesson.map(({ lessonTitle, topics }) => (
                      <Collapsible
                        key={lessonTitle}
                        open={expandedLessons.has(lessonTitle)}
                        onOpenChange={() => toggleLessonExpansion(lessonTitle)}
                      >
                        <CollapsibleTrigger asChild>
                          <Button
                            variant="ghost"
                            className="w-full justify-between p-3 h-auto"
                          >
                            <div className="flex items-center space-x-2">
                              {expandedLessons.has(lessonTitle) ? (
                                <ChevronDown className="h-4 w-4" />
                              ) : (
                                <ChevronRight className="h-4 w-4" />
                              )}
                              <span className="font-medium text-sm">{lessonTitle}</span>
                              <Badge variant="secondary">{topics.length}</Badge>
                            </div>
                          </Button>
                        </CollapsibleTrigger>
                        <CollapsibleContent>
                          <div className="grid gap-2 p-2">
                            {topics.map((topic) => (
                              <DraggableTopicCard
                                key={topic.id}
                                topic={topic}
                                isSelected={selectedTopicIds.has(topic.id)}
                                onSelect={() => handleTopicSelect(topic.id)}
                                onRemove={() => handleTopicRemove(topic.id)}
                              />
                            ))}
                          </div>
                        </CollapsibleContent>
                      </Collapsible>
                    ))}
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="selected" className="flex-1 min-h-0 flex flex-col p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-medium">Selected Topics</h3>
                {selectedTopics.length > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleClearSelection}
                    className="text-red-600 hover:text-red-700"
                  >
                    Clear All
                  </Button>
                )}
              </div>

              <div className="flex-1 min-h-0">
                <DropZone onDrop={handleTopicDrop}>
                  {selectedTopics.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-center text-gray-500">
                      <BookOpen className="h-8 w-8 mb-2" />
                      <p className="text-sm">Drag topics here to add them</p>
                      <p className="text-xs">or click to select</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {selectedTopics.map((topic) => (
                        <Card key={topic.id} className="border-blue-200 bg-blue-50">
                          <CardContent className="p-3">
                            <div className="flex items-start justify-between">
                              <div className="flex-1 min-w-0">
                                <h4 className="font-medium text-sm text-gray-900 truncate">
                                  {topic.title}
                                </h4>
                                <p className="text-xs text-gray-600 truncate">
                                  {topic.lessonTitle}
                                </p>
                              </div>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleTopicRemove(topic.id)}
                                className="h-6 w-6 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                              >
                                <X className="h-3 w-3" />
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </DropZone>
              </div>

              <div className="text-sm text-gray-600 mt-4">
                {selectedTopics.length} topic{selectedTopics.length !== 1 ? 's' : ''} selected
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Desktop Layout - Side by Side */}
        <div className="hidden lg:flex flex-1 min-h-0 flex-col lg:flex-row gap-4 p-6 overflow-hidden">
          {/* Available Topics Panel */}
          <div className="flex-1 min-h-0 flex flex-col">
            {/* Search - Fixed */}
            <div className="flex-shrink-0 mb-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search topics..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            {/* Topics List - Scrollable */}
            <div className="flex-1 min-h-0 overflow-y-auto">
              {availableTopicsLoading ? (
                <div className="flex items-center justify-center h-32">
                  <div className="text-lg">Loading available topics...</div>
                </div>
              ) : availableTopicsError ? (
                <div className="flex items-center justify-center h-32">
                  <div className="text-lg text-red-600">Error loading topics. Please try again.</div>
                </div>
              ) : topicsByLesson.length === 0 ? (
                <div className="text-center py-8">
                  <div className="text-gray-500 mb-4">
                    <AlertCircle className="h-12 w-12 mx-auto mb-2" />
                    <p>No available topics found.</p>
                  </div>
                  <p className="text-sm text-gray-400">
                    {searchQuery ? 'Try adjusting your search.' : 'All topics from this subject may already be mapped to this exam.'}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {topicsByLesson.map(({ lessonTitle, topics }) => (
                    <Collapsible
                      key={lessonTitle}
                      open={expandedLessons.has(lessonTitle)}
                      onOpenChange={() => toggleLessonExpansion(lessonTitle)}
                    >
                      <CollapsibleTrigger asChild>
                        <Button
                          variant="ghost"
                          className="w-full justify-between p-3 h-auto"
                        >
                          <div className="flex items-center space-x-2">
                            {expandedLessons.has(lessonTitle) ? (
                              <ChevronDown className="h-4 w-4" />
                            ) : (
                              <ChevronRight className="h-4 w-4" />
                            )}
                            <span className="font-medium">{lessonTitle}</span>
                            <Badge variant="secondary">{topics.length}</Badge>
                          </div>
                        </Button>
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <div className="grid gap-2 p-2">
                          {topics.map((topic) => (
                            <DraggableTopicCard
                              key={topic.id}
                              topic={topic}
                              isSelected={selectedTopicIds.has(topic.id)}
                              onSelect={() => handleTopicSelect(topic.id)}
                              onRemove={() => handleTopicRemove(topic.id)}
                            />
                          ))}
                        </div>
                      </CollapsibleContent>
                    </Collapsible>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Selected Topics Panel */}
          <div className="w-80 flex-shrink-0 flex flex-col">
            <div className="flex-1 flex flex-col space-y-4">
              <div className="flex items-center justify-between flex-shrink-0">
                <h3 className="font-medium">Selected Topics</h3>
                {selectedTopics.length > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleClearSelection}
                    className="text-red-600 hover:text-red-700"
                  >
                    Clear All
                  </Button>
                )}
              </div>

              <div className="flex-1 min-h-0">
                <DropZone onDrop={handleTopicDrop}>
                  {selectedTopics.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-center text-gray-500">
                      <BookOpen className="h-8 w-8 mb-2" />
                      <p className="text-sm">Drag topics here to add them</p>
                      <p className="text-xs">or click to select</p>
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-[300px] overflow-y-auto">
                      {selectedTopics.map((topic) => (
                        <Card key={topic.id} className="border-blue-200 bg-blue-50">
                          <CardContent className="p-3">
                            <div className="flex items-start justify-between">
                              <div className="flex-1 min-w-0">
                                <h4 className="font-medium text-sm text-gray-900 truncate">
                                  {topic.title}
                                </h4>
                                <p className="text-xs text-gray-600 truncate">
                                  {topic.lessonTitle}
                                </p>
                              </div>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleTopicRemove(topic.id)}
                                className="h-6 w-6 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                              >
                                <X className="h-3 w-3" />
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </DropZone>
              </div>

              <div className="text-sm text-gray-600 flex-shrink-0">
                {selectedTopics.length} topic{selectedTopics.length !== 1 ? 's' : ''} selected
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons - Fixed */}
        <div className="flex-shrink-0 flex justify-end space-x-2 p-4 sm:p-6 border-t bg-gray-50">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isAddingTopic}
            className="flex-1 sm:flex-none"
          >
            Cancel
          </Button>
          <Button
            onClick={handleAddSelectedTopics}
            disabled={selectedTopics.length === 0 || isAddingTopic}
            className="flex-1 sm:flex-none"
          >
            {isAddingTopic ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Adding...
              </>
            ) : (
              <>
                <Plus className="h-4 w-4 mr-2" />
                Add {selectedTopics.length} Topic{selectedTopics.length !== 1 ? 's' : ''}
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
} 