import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  BookOpen, 
  FileCheck, 
  GraduationCap, 
  Calendar,
  ArrowRight,
  CheckCircle,
  AlertTriangle
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';

type TodoItemType = "revision" | "practice" | "exam" | "daily-revision";

type TodoItem = {
  id: string;
  title: string;
  subject: string;
  type: TodoItemType;
  dueDate: string;
  daysLeft: number;
  priority: "high" | "medium" | "low";
  targetPath: string;
  isOverdue: boolean;
};

// Mobile Todo Item
const MobileTodoItem = ({ item, onAction, onComplete }: { 
  item: TodoItem; 
  onAction: (item: TodoItem) => void; 
  onComplete: (e: React.MouseEvent, itemId: string) => void;
}) => {
  const getPriorityClass = (priority: string, isOverdue: boolean) => {
    if (isOverdue) return "bg-red-500";
    
    switch (priority) {
      case "high": return "bg-red-500";
      case "medium": return "bg-amber-500";
      case "low": return "bg-green-500";
      default: return "bg-gray-500";
    }
  };

  const getTodoIcon = (type: TodoItemType) => {
    switch (type) {
      case "daily-revision":
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case "revision":
        return <BookOpen className="h-5 w-5 text-blue-500" />;
      case "practice":
        return <FileCheck className="h-5 w-5 text-amber-500" />;
      case "exam":
        return <GraduationCap className="h-5 w-5 text-purple-500" />;
    }
  };

  return (
    <div 
      className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
        item.isOverdue ? "bg-red-50 border-red-200 hover:bg-red-100" : "bg-gray-50 hover:bg-gray-100"
      }`}
      onClick={() => onAction(item)}
    >
      <div className="flex-shrink-0">
        {item.isOverdue ? 
          <AlertTriangle className="h-5 w-5 text-red-500" /> : 
          getTodoIcon(item.type)
        }
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <p className="font-medium text-sm truncate">{item.title}</p>
          {item.isOverdue && (
            <Badge variant="destructive" className="text-xs py-0">
              OVERDUE
            </Badge>
          )}
        </div>
        <p className="text-xs text-muted-foreground mb-1">{item.subject}</p>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Calendar className="h-3 w-3" />
            <span className={item.isOverdue ? "text-red-500 font-medium" : ""}>
              {item.dueDate}
            </span>
          </div>
          <Badge className={`text-xs py-0 px-1.5 ${getPriorityClass(item.priority, item.isOverdue)}`}>
            {item.priority}
          </Badge>
        </div>
      </div>
      <div className="flex-shrink-0">
        <Button
          size="sm" 
          variant="ghost"
          className="h-8 w-8 p-0 rounded-full"
          onClick={(e) => onComplete(e, item.id)}
        >
          <CheckCircle className="h-4 w-4 text-green-500" />
        </Button>
      </div>
    </div>
  );
};

export const TodoListSection = () => {
  const navigate = useNavigate();
  const { isMobile } = useResponsiveLayout();
  
  // Mock data - would come from API
  const [todoItems] = useState<TodoItem[]>([
    {
      id: "todo-1",
      title: "Complete daily revision for Algebra",
      subject: "Mathematics",
      type: "daily-revision",
      dueDate: "Today",
      daysLeft: 0,
      priority: "high",
      targetPath: "/topic/algebra-advanced",
      isOverdue: false
    },
    {
      id: "todo-2",
      title: "Revise topic 5 of lesson 2",
      subject: "Mathematics",
      type: "revision",
      dueDate: "Today",
      daysLeft: 0,
      priority: "high",
      targetPath: "/topic/algebra-advanced",
      isOverdue: true
    },
    {
      id: "todo-3",
      title: "Practice lesson 1",
      subject: "Mathematics",
      type: "practice",
      dueDate: "Tomorrow",
      daysLeft: 1,
      priority: "medium",
      targetPath: "/topic/algebra-intro",
      isOverdue: false
    },
    {
      id: "todo-4",
      title: "Practice lesson 2",
      subject: "Mathematics",
      type: "practice",
      dueDate: "May 18",
      daysLeft: 18,
      priority: "medium",
      targetPath: "/topic/linear-equations",
      isOverdue: false
    },
    {
      id: "todo-5",
      title: "Exam Practice",
      subject: "Mathematics",
      type: "exam",
      dueDate: "May 20",
      daysLeft: 20,
      priority: "high",
      targetPath: "/assessments",
      isOverdue: false
    },
  ]);

  const handleTodoAction = (item: TodoItem) => {
    // Fixed navigation by ensuring the path is correct
    if (item.type === "revision" || item.type === "daily-revision") {
      // For revision items, ensure we're navigating to the revision tab
      const path = item.targetPath;
      navigate(path, { state: { initialTab: 'revision' } });
    } else {
      navigate(item.targetPath);
    }
    
    const actionMessages = {
      "daily-revision": `Starting daily revision for ${item.subject}`,
      "revision": `Starting revision for ${item.title}`,
      "practice": `Starting practice for ${item.title}`,
      "exam": `Starting exam practice for ${item.subject}`,
    };
    
    toast.success(actionMessages[item.type], {
      description: "Loading content...",
    });
  };

  const handleMarkComplete = (e: React.MouseEvent, itemId: string) => {
    e.stopPropagation();
    toast.success("Task marked as complete", {
      description: "Your progress has been updated",
    });
  };

  // Sort items by priority and due date
  const sortedItems = [...todoItems].sort((a, b) => {
    // Overdue items first
    if (a.isOverdue && !b.isOverdue) return -1;
    if (!a.isOverdue && b.isOverdue) return 1;
    
    // Then by days left
    if (a.daysLeft !== b.daysLeft) {
      return a.daysLeft - b.daysLeft;
    }
    
    // Then by priority
    const priorityValues = { high: 0, medium: 1, low: 2 };
    return priorityValues[a.priority] - priorityValues[b.priority];
  });

  const getPriorityClass = (priority: string, isOverdue: boolean) => {
    if (isOverdue) return "bg-red-500";
    
    switch (priority) {
      case "high": return "bg-red-500";
      case "medium": return "bg-amber-500";
      case "low": return "bg-green-500";
      default: return "bg-gray-500";
    }
  };

  const getTodoIcon = (type: TodoItemType) => {
    switch (type) {
      case "daily-revision":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "revision":
        return <BookOpen className="h-4 w-4 text-blue-500" />;
      case "practice":
        return <FileCheck className="h-4 w-4 text-amber-500" />;
      case "exam":
        return <GraduationCap className="h-4 w-4 text-purple-500" />;
    }
  };

  // Mobile Layout
  if (isMobile) {
    return (
      <div className="space-y-3">
        {sortedItems.length === 0 ? (
          <div className="text-center py-8">
            <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-2" />
            <p className="text-muted-foreground">All caught up! No pending tasks.</p>
          </div>
        ) : (
          sortedItems.map((item) => (
            <MobileTodoItem 
              key={item.id} 
              item={item} 
              onAction={handleTodoAction}
              onComplete={handleMarkComplete}
            />
          ))
        )}
      </div>
    );
  }

  // Desktop/Tablet Layout
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          <CheckCircle className="h-5 w-5 text-primary" />
          To-Do List
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {sortedItems.length === 0 ? (
          <p className="text-center text-muted-foreground py-4">All caught up! No pending tasks.</p>
        ) : (
          <>
            {sortedItems.map((item) => (
              <div 
                key={item.id} 
                className={`flex items-center justify-between border-b pb-3 last:border-0 last:pb-0 ${
                  item.isOverdue ? "bg-red-50 -mx-2 px-2 rounded-md" : ""
                }`}
              >
                <div className="flex items-start gap-2">
                  <div className="mt-0.5">
                    {item.isOverdue ? 
                      <AlertTriangle className="h-4 w-4 text-red-500" /> : 
                      getTodoIcon(item.type)
                    }
                  </div>
                  <div>
                    <p className="font-medium text-sm flex items-center">
                      {item.title}
                      {item.isOverdue && (
                        <Badge variant="destructive" className="ml-2 text-[10px] py-0">
                          OVERDUE
                        </Badge>
                      )}
                    </p>
                    <div className="flex items-center flex-wrap gap-2 mt-0.5">
                      <span className="text-xs text-muted-foreground">{item.subject}</span>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Calendar className="h-3 w-3" />
                        <span className={item.isOverdue ? "text-red-500 font-medium" : ""}>
                          {item.dueDate}
                        </span>
                      </div>
                      <Badge className={`text-[10px] py-0 px-1.5 ${getPriorityClass(item.priority, item.isOverdue)}`}>
                        {item.priority}
                      </Badge>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm" 
                    variant="ghost"
                    className="h-8 w-8 p-0 rounded-full"
                    onClick={(e) => handleMarkComplete(e, item.id)}
                  >
                    <CheckCircle className="h-4 w-4 text-green-500" />
                  </Button>
                  <Button
                    size="sm"
                    variant={item.isOverdue || item.priority === "high" ? "default" : "outline"}
                    className="gap-1"
                    onClick={() => handleTodoAction(item)}
                  >
                    Start
                    <ArrowRight className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            ))}
            <div className="flex justify-center pt-2">
              <Button variant="link" size="sm" className="text-primary">
                View all tasks
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
};
