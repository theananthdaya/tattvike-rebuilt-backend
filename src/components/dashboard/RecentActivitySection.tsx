
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BookOpen, FileCheck, ArrowRight, CheckCircle, Clock, GraduationCap } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';

type ActivityType = "revision" | "practice" | "exam" | "daily-revision";

type ActivityItem = {
  id: string;
  title: string;
  type: ActivityType;
  subject: string;
  status: "in-progress" | "completed" | "not-started";
  completionPercentage?: number;
  actionLabel: string;
  targetPath: string;
  date: string;
  timeAgo: string;
};

// Mobile Activity Item
const MobileActivityItem = ({ activity, onAction }: { activity: ActivityItem; onAction: (activity: ActivityItem) => void }) => {
  const getActivityIcon = (type: ActivityType) => {
    switch (type) {
      case "revision":
        return <BookOpen className="h-5 w-5 text-blue-500" />;
      case "daily-revision":
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case "practice":
        return <FileCheck className="h-5 w-5 text-amber-500" />;
      case "exam":
        return <GraduationCap className="h-5 w-5 text-purple-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "in-progress":
        return <Badge className="bg-blue-100 text-blue-800 text-xs">In Progress</Badge>;
      case "completed":
        return <Badge className="bg-green-100 text-green-800 text-xs">Completed</Badge>;
      case "not-started":
        return <Badge className="bg-amber-100 text-amber-800 text-xs">New</Badge>;
      default:
        return null;
    }
  };

  return (
    <div 
      className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border cursor-pointer hover:bg-gray-100 transition-colors"
      onClick={() => onAction(activity)}
    >
      <div className="flex-shrink-0">
        {getActivityIcon(activity.type)}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <p className="font-medium text-sm truncate">{activity.title}</p>
          {getStatusBadge(activity.status)}
        </div>
        <p className="text-xs text-muted-foreground mb-1">{activity.subject}</p>
        
        {activity.status === "in-progress" && activity.completionPercentage && (
          <div className="w-full bg-gray-200 rounded-full h-2 mb-1">
            <div 
              className="bg-blue-500 h-2 rounded-full" 
              style={{ width: `${activity.completionPercentage}%` }}
            ></div>
          </div>
        )}
        
        <div className="flex items-center text-xs text-muted-foreground">
          <Clock className="h-3 w-3 mr-1" />
          <span>{activity.timeAgo}</span>
        </div>
      </div>
      <div className="flex-shrink-0">
        <Button 
          size="sm" 
          variant={activity.status === "in-progress" ? "default" : "outline"}
          className="gap-1"
        >
          {activity.actionLabel}
          <ArrowRight className="h-3 w-3" />
        </Button>
      </div>
    </div>
  );
};

export const RecentActivitySection = () => {
  const navigate = useNavigate();
  const { isMobile } = useResponsiveLayout();
  
  // Mock data - would come from API
  const [activities] = useState<ActivityItem[]>([
    {
      id: "topic-1",
      title: "Revising Introduction to Algebra",
      subject: "Mathematics",
      type: "revision",
      status: "in-progress",
      completionPercentage: 65,
      actionLabel: "Continue",
      targetPath: "/topic/algebra-intro",
      date: "April 30, 2025",
      timeAgo: "10 minutes ago"
    },
    {
      id: "topic-2",
      title: "Revised Linear Equations",
      subject: "Physics",
      type: "revision",
      status: "completed",
      completionPercentage: 100,
      actionLabel: "Start Practice",
      targetPath: "/topic/linear-equations",
      date: "April 29, 2025",
      timeAgo: "2 hours ago"
    },
    {
      id: "daily-1",
      title: "Daily revision: Newton's Laws",
      subject: "Physics",
      type: "daily-revision",
      status: "not-started",
      actionLabel: "Start Revision",
      targetPath: "/topic/newton-laws",
      date: "April 30, 2025",
      timeAgo: "Just now"
    },
    {
      id: "exam-1",
      title: "Completed Math Term 1 Exam Revision",
      subject: "Mathematics",
      type: "exam",
      status: "completed",
      completionPercentage: 100,
      actionLabel: "Start Exam Practice 1",
      targetPath: "/assessments",
      date: "April 28, 2025",
      timeAgo: "Yesterday"
    },
  ]);

  const handleActivityAction = (activity: ActivityItem) => {
    navigate(activity.targetPath);
    
    const actionMessages = {
      "in-progress": `Continuing with ${activity.title}`,
      "completed": `Starting ${activity.actionLabel.toLowerCase()} for ${activity.title}`,
      "not-started": `Starting ${activity.title}`,
    };
    
    toast.success(actionMessages[activity.status], {
      description: "Loading content...",
    });
  };

  const getActivityIcon = (type: ActivityType) => {
    switch (type) {
      case "revision":
        return <BookOpen className="h-4 w-4 text-blue-500" />;
      case "daily-revision":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "practice":
        return <FileCheck className="h-4 w-4 text-amber-500" />;
      case "exam":
        return <GraduationCap className="h-4 w-4 text-purple-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "in-progress":
        return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-200">In Progress</Badge>;
      case "completed":
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-200">Completed</Badge>;
      case "not-started":
        return <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-200">New</Badge>;
      default:
        return null;
    }
  };

  // Mobile Layout
  if (isMobile) {
    return (
      <div className="space-y-3">
        {activities.map((activity) => (
          <MobileActivityItem 
            key={activity.id} 
            activity={activity} 
            onAction={handleActivityAction}
          />
        ))}
      </div>
    );
  }

  // Desktop/Tablet Layout
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          <Clock className="h-5 w-5 text-primary" />
          Recent Activity
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {activities.map((activity) => (
          <div 
            key={activity.id} 
            className="flex items-start justify-between border-b pb-3 last:border-0 last:pb-0"
          >
            <div className="flex items-start gap-2">
              <div className="mt-0.5">
                {getActivityIcon(activity.type)}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-medium text-sm">{activity.title}</p>
                  {getStatusBadge(activity.status)}
                </div>
                <p className="text-xs text-muted-foreground">{activity.subject}</p>
                
                {activity.status === "in-progress" && activity.completionPercentage && (
                  <div className="w-full bg-gray-200 rounded-full h-1.5 mt-1 mb-1">
                    <div 
                      className="bg-blue-500 h-1.5 rounded-full" 
                      style={{ width: `${activity.completionPercentage}%` }}
                    ></div>
                  </div>
                )}
                
                <div className="flex items-center text-xs text-muted-foreground mt-0.5">
                  <Clock className="h-3 w-3 mr-1" />
                  <span>{activity.timeAgo}</span>
                </div>
              </div>
            </div>
            <Button 
              size="sm" 
              variant={activity.status === "in-progress" ? "default" : "outline"}
              className="gap-1 whitespace-nowrap"
              onClick={() => handleActivityAction(activity)}
            >
              {activity.actionLabel}
              <ArrowRight className="h-3 w-3" />
            </Button>
          </div>
        ))}
        <div className="flex justify-center pt-2">
          <Button variant="link" size="sm" className="text-primary">
            View all activity
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
