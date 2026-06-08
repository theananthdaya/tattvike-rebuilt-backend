
import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CalendarClock, CheckCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/date-utils";
import { useIsMobile } from "@/hooks/use-mobile";
import { ActionReminder } from "./ScheduleCalendar";
import { useNavigate } from "react-router-dom";

interface ActionRemindersProps {
  actions: ActionReminder[];
  onActionComplete: (id: string) => void;
}

export const ActionReminders: React.FC<ActionRemindersProps> = ({
  actions,
  onActionComplete,
}) => {
  const isMobile = useIsMobile();
  const navigate = useNavigate();
  const pendingActions = actions.filter(action => action.status === "pending");
  const sortedActions = [...pendingActions].sort(
    (a, b) => a.dueInDays - b.dueInDays
  );
  
  const handleActionClick = (action: ActionReminder) => {
    // Navigate to the action path if provided
    if (action.actionPath) {
      navigate(action.actionPath);
    } else if (action.relatedTo) {
      // Navigate to the related exam/subject if available
      const subjectId = action.relatedTo.split('-')[1]; // Assuming format "se1" where 1 is the ID
      if (subjectId) {
        navigate(`/exam-topics/${action.relatedTo}/subject-${subjectId}`);
      }
    }
  };
  
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-xl">Action Items</CardTitle>
      </CardHeader>
      <CardContent>
        {sortedActions.length === 0 ? (
          <div className="text-center py-6">
            <CheckCircle className="h-10 w-10 text-green-500 mx-auto mb-2" />
            <p className="text-muted-foreground">No pending actions</p>
          </div>
        ) : (
          <div className="space-y-3">
            {sortedActions.slice(0, 5).map((action) => (
              <Card key={action.id} className="p-4">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <Badge 
                        className={
                          action.type === "action" 
                            ? "bg-amber-500 text-white" 
                            : "bg-blue-500 text-white"
                        }
                      >
                        {action.type === "action" ? "Action Required" : "Reminder"}
                      </Badge>
                      <Badge 
                        variant="outline" 
                        className={action.dueInDays <= 1 ? "text-destructive border-destructive" : ""}
                      >
                        {action.dueInDays === 0 
                          ? "Due today" 
                          : `Due in ${action.dueInDays} days`}
                      </Badge>
                    </div>
                    <h3 className="font-medium mt-2">{action.title}</h3>
                    <p className="text-sm text-muted-foreground mt-1">{action.description}</p>
                    <div className="flex items-center text-xs text-muted-foreground mt-2">
                      <CalendarClock className="h-3 w-3 mr-1" />
                      <span>{formatDate(action.date)}</span>
                    </div>
                  </div>
                </div>
                <div className={`flex mt-3 ${isMobile ? "flex-col space-y-2" : "justify-end space-x-2"}`}>
                  <Button 
                    size="sm"
                    className={isMobile ? "w-full" : ""}
                    onClick={() => handleActionClick(action)}
                  >
                    Go to Action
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
