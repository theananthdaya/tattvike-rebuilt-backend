
import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CalendarClock, BookOpen, FileCheck } from "lucide-react";
import { formatDate } from "@/lib/date-utils";
import { useIsMobile } from "@/hooks/use-mobile";
import { useNavigate } from "react-router-dom";
import { Progress } from "@/components/ui/progress";
import type { SubjectExamWithProgress } from "@/hooks/useScheduleData";

interface UpcomingExamsProps {
  exams: SubjectExamWithProgress[];
}

export const UpcomingExams: React.FC<UpcomingExamsProps> = ({ exams }) => {
  const isMobile = useIsMobile();
  const navigate = useNavigate();
  const sortedExams = [...exams].sort((a, b) => a.date.getTime() - b.date.getTime());

  const examsWithCountdown = sortedExams.map((exam) => {
    const today = new Date();
    const daysRemaining = Math.ceil(
      (exam.date.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
    );
    return {
      ...exam,
      daysRemaining,
      urgency:
        daysRemaining <= 7 ? "urgent" : daysRemaining <= 14 ? "upcoming" : "future",
    };
  });
  
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-xl">Upcoming Exams</CardTitle>
      </CardHeader>
      <CardContent>
        {examsWithCountdown.length === 0 ? (
          <p className="text-center text-muted-foreground py-4">
            No upcoming exams scheduled
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {examsWithCountdown.slice(0, 4).map((exam) => (
              <Card 
                key={exam.id}
                className={`p-4 hover:shadow-md transition-shadow border-l-4 ${
                  exam.urgency === "urgent" ? "border-l-red-500" :
                  exam.urgency === "upcoming" ? "border-l-amber-500" : 
                  "border-l-green-500"
                }`}
              >
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <Badge variant="outline">{exam.subject}</Badge>
                    <h3 className="font-medium mt-2">{exam.title}</h3>
                  </div>
                  <Badge 
                    className={`${
                      exam.daysRemaining <= 7 ? "bg-red-100 text-red-800 hover:bg-red-200" :
                      exam.daysRemaining <= 14 ? "bg-amber-100 text-amber-800 hover:bg-amber-200" :
                      "bg-green-100 text-green-800 hover:bg-green-200"
                    }`}
                  >
                    {exam.daysRemaining} days left
                  </Badge>
                </div>
                <div className="flex items-center text-sm text-muted-foreground mb-3">
                  <CalendarClock className="h-3 w-3 mr-1" />
                  <span>{formatDate(exam.date)}</span>
                </div>
                
                <div className="mb-4 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center">
                      <BookOpen className="h-3 w-3 text-blue-500 mr-1" />
                      <span>Revision</span>
                    </div>
                    <span>
                      {exam.progress.revision.completed}/{exam.progress.revision.total}
                    </span>
                  </div>
                  <Progress
                    value={
                      exam.progress.revision.total > 0
                        ? (exam.progress.revision.completed / exam.progress.revision.total) * 100
                        : 0
                    }
                    className="h-1.5"
                  />

                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center">
                      <FileCheck className="h-3 w-3 text-amber-500 mr-1" />
                      <span>Practice passed</span>
                    </div>
                    <span>
                      {exam.progress.practice.passed ?? exam.progress.practice.completed}/
                      {exam.progress.practice.total} passed
                    </span>
                  </div>
                  <Progress
                    value={
                      exam.progress.practice.total > 0
                        ? ((exam.progress.practice.passed ?? exam.progress.practice.completed) /
                            exam.progress.practice.total) *
                          100
                        : 0
                    }
                    className="h-1.5"
                  />
                </div>

                <div className={`flex ${isMobile ? "flex-col space-y-2" : "justify-between"}`}>
                  <Button
                    variant="outline"
                    size="sm"
                    className={isMobile ? "w-full" : ""}
                    onClick={() =>
                      navigate(
                        `/exam-topics/${exam.examScheduleId}/${exam.id}`
                      )
                    }
                  >
                    Review Topics
                  </Button>
                  <Button
                    size="sm"
                    className={isMobile ? "w-full" : ""}
                    onClick={() => navigate(`/exam-practice/${exam.id}`)}
                  >
                    Start Practice
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
