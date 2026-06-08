
import React, { useState } from "react";
import { Calendar } from "@/components/ui/calendar";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/date-utils";
import { useIsMobile } from "@/hooks/use-mobile";
import { 
  CalendarDays, 
  CalendarClock, 
  ChevronLeft, 
  ChevronRight 
} from "lucide-react";
import { useNavigate } from "react-router-dom";

export interface ExamPeriod {
  id: string;
  title: string;
  startDate: Date;
  endDate: Date;
  type: "examPeriod";
}

export interface SubjectExam {
  id: string;
  title: string;
  subject: string;
  date: Date;
  type: "subjectExam";
}

export interface ActionReminder {
  id: string;
  title: string;
  description: string;
  date: Date;
  dueInDays: number;
  type: "action" | "reminder";
  status: "pending" | "completed";
  relatedTo?: string;
  actionPath?: string; // Path to navigate to for completing the action
}

export type CalendarEvent = ExamPeriod | SubjectExam | ActionReminder;

interface ScheduleCalendarProps {
  events: CalendarEvent[];
  onActionComplete: (id: string) => void;
}

export const ScheduleCalendar: React.FC<ScheduleCalendarProps> = ({
  events,
  onActionComplete,
}) => {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date());
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [dayEvents, setDayEvents] = useState<CalendarEvent[]>([]);
  const [currentEventIndex, setCurrentEventIndex] = useState(0);
  
  const isMobile = useIsMobile();
  const navigate = useNavigate();

  // Get events for the selected date
  const getDayEvents = (day: Date): CalendarEvent[] => {
    if (!day) return [];
    
    return events.filter((event) => {
      if ("startDate" in event && "endDate" in event) {
        // For exam periods
        return day >= event.startDate && day <= event.endDate;
      } else if ("date" in event) {
        // For subject exams and actions/reminders
        return event.date.toDateString() === day.toDateString();
      }
      return false;
    });
  };

  // Custom renderer for calendar days
  const renderDay = (day: Date): React.ReactNode => {
    const dayEvents = getDayEvents(day);
    
    if (dayEvents.length === 0) return null;
    
    // Count event types
    let examPeriods = 0;
    let subjectExams = 0;
    let actions = 0;
    
    dayEvents.forEach(event => {
      if (event.type === "examPeriod") examPeriods++;
      else if (event.type === "subjectExam") subjectExams++;
      else actions++;
    });
    
    return (
      <div className="absolute bottom-1 left-0 right-0 flex justify-center gap-0.5">
        {examPeriods > 0 && <div className="w-1 h-1 bg-destructive rounded-full" />}
        {subjectExams > 0 && <div className="w-1 h-1 bg-primary rounded-full" />}
        {actions > 0 && <div className="w-1 h-1 bg-amber-500 rounded-full" />}
      </div>
    );
  };

  const handleDayClick = (day: Date | undefined) => {
    if (!day) return;
    
    const events = getDayEvents(day);
    if (events.length > 0) {
      setDayEvents(events);
      setCurrentEventIndex(0);
      setIsDialogOpen(true);
    }
    
    setSelectedDate(day);
  };

  const handlePrevMonth = () => {
    const prev = new Date(currentMonth);
    prev.setMonth(prev.getMonth() - 1);
    setCurrentMonth(prev);
  };

  const handleNextMonth = () => {
    const next = new Date(currentMonth);
    next.setMonth(next.getMonth() + 1);
    setCurrentMonth(next);
  };
  
  const handlePrevEvent = () => {
    setCurrentEventIndex(prevIndex => 
      prevIndex > 0 ? prevIndex - 1 : dayEvents.length - 1
    );
  };
  
  const handleNextEvent = () => {
    setCurrentEventIndex(prevIndex => 
      prevIndex < dayEvents.length - 1 ? prevIndex + 1 : 0
    );
  };
  
  const handleActionButtonClick = (event: ActionReminder) => {
    setIsDialogOpen(false);
    
    // Check if an action path is provided
    if (event.actionPath) {
      navigate(event.actionPath);
    } else if (event.relatedTo) {
      // Navigate to the related exam/subject if available
      const relatedEvent = events.find(e => "id" in e && e.id === event.relatedTo);
      if (relatedEvent && relatedEvent.type === "subjectExam") {
        navigate(`/exam-topics/${relatedEvent.id}/${relatedEvent.subject.toLowerCase()}`);
      }
    }
  };

  const renderEventDetails = () => {
    if (dayEvents.length === 0) return null;
    
    const selectedEvent = dayEvents[currentEventIndex];
    const hasMultipleEvents = dayEvents.length > 1;

    const eventContent = () => {
      if (selectedEvent.type === "examPeriod" && "startDate" in selectedEvent) {
        return (
          <>
            <DialogHeader>
              <DialogTitle className="text-lg">{selectedEvent.title}</DialogTitle>
            </DialogHeader>
            <div className="space-y-3 mt-4">
              <div className="flex items-center gap-2 text-sm">
                <CalendarDays className="h-4 w-4 text-muted-foreground" />
                <span>
                  {formatDate(selectedEvent.startDate)} - {formatDate(selectedEvent.endDate)}
                </span>
              </div>
              <Badge className="bg-destructive">Exam Period</Badge>
              <div className="mt-4 pt-2 border-t">
                <p className="text-sm text-muted-foreground">
                  This is an examination period. Make sure to prepare for all subject exams during this time.
                </p>
              </div>
              <div className="flex justify-end mt-4">
                <Button onClick={() => setIsDialogOpen(false)}>Close</Button>
              </div>
            </div>
          </>
        );
      } else if (selectedEvent.type === "subjectExam" && "subject" in selectedEvent) {
        return (
          <>
            <DialogHeader>
              <DialogTitle className="text-lg">{selectedEvent.title}</DialogTitle>
            </DialogHeader>
            <div className="space-y-3 mt-4">
              <div className="flex items-center gap-2 text-sm">
                <CalendarClock className="h-4 w-4 text-muted-foreground" />
                <span>{formatDate(selectedEvent.date)}</span>
              </div>
              <div className="flex items-center gap-2">
                <Badge className="bg-primary">{selectedEvent.subject}</Badge>
                <Badge>Subject Exam</Badge>
              </div>
              <div className="mt-4 pt-2 border-t">
                <p className="text-sm text-muted-foreground">
                  Prepare for your {selectedEvent.subject} exam. Make sure to complete all revision and practice assessments.
                </p>
              </div>
              <div className="flex justify-between mt-4">
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Close
                </Button>
                <Button onClick={() => {
                  setIsDialogOpen(false);
                  navigate(`/exam-topics/${selectedEvent.id}/${selectedEvent.subject.toLowerCase()}`);
                }}>
                  Go to Revision
                </Button>
              </div>
            </div>
          </>
        );
      } else if ((selectedEvent.type === "action" || selectedEvent.type === "reminder") && "description" in selectedEvent) {
        return (
          <>
            <DialogHeader>
              <DialogTitle className="text-lg">{selectedEvent.title}</DialogTitle>
            </DialogHeader>
            <div className="space-y-3 mt-4">
              <div className="flex items-center gap-2 text-sm">
                <CalendarClock className="h-4 w-4 text-muted-foreground" />
                <span>{formatDate(selectedEvent.date)}</span>
              </div>
              <Badge className="bg-amber-500">{selectedEvent.type === "action" ? "Action Required" : "Reminder"}</Badge>
              <div className="mt-4 pt-2 border-t">
                <p className="text-sm text-muted-foreground">
                  {selectedEvent.description}
                </p>
                {selectedEvent.dueInDays > 0 ? (
                  <p className="text-sm font-medium mt-2 text-amber-500">
                    Due in {selectedEvent.dueInDays} days
                  </p>
                ) : (
                  <p className="text-sm font-medium mt-2 text-destructive">
                    Due today
                  </p>
                )}
              </div>
              <div className="flex justify-between mt-4">
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Close
                </Button>
                {selectedEvent.status === "pending" && (
                  <Button onClick={() => handleActionButtonClick(selectedEvent)}>
                    Go to Action
                  </Button>
                )}
              </div>
            </div>
          </>
        );
      }
      
      return null;
    };

    return (
      <div className="relative">
        {hasMultipleEvents && (
          <div className="absolute top-1/2 -left-2 -translate-y-1/2 z-10">
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8 rounded-full"
              onClick={handlePrevEvent}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
          </div>
        )}
        
        <div className="px-2">
          {eventContent()}
        </div>
        
        {hasMultipleEvents && (
          <>
            <div className="absolute top-1/2 -right-2 -translate-y-1/2 z-10">
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 rounded-full"
                onClick={handleNextEvent}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
            
            <div className="flex justify-center mt-4 gap-1">
              {dayEvents.map((_, index) => (
                <div 
                  key={index}
                  className={`w-2 h-2 rounded-full cursor-pointer ${
                    index === currentEventIndex ? 'bg-primary' : 'bg-muted'
                  }`}
                  onClick={() => setCurrentEventIndex(index)}
                />
              ))}
            </div>
          </>
        )}
      </div>
    );
  };

  return (
    <>
      <Card className="p-4">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-medium">
            {currentMonth.toLocaleString('default', { month: 'long', year: 'numeric' })}
          </h2>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="h-8 w-8 p-0"
              onClick={handlePrevMonth}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button 
              variant="outline"
              size="sm"
              className="h-8 w-8 p-0"
              onClick={handleNextMonth}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
        
        <Calendar
          mode="single"
          selected={selectedDate}
          onSelect={handleDayClick}
          month={currentMonth}
          onMonthChange={setCurrentMonth}
          components={{
            DayContent: ({ date }) => (
              <div className="relative h-full w-full flex items-center justify-center">
                {date.getDate()}
                {renderDay(date)}
              </div>
            ),
          }}
          className={isMobile ? "mx-auto max-w-[300px]" : ""}
          showOutsideDays
        />
        
        <div className="mt-4 pt-2 border-t flex items-center justify-center gap-4 text-xs">
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-destructive" />
            <span>Exam Period</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-primary" />
            <span>Subject Exam</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-amber-500" />
            <span>Action/Reminder</span>
          </div>
        </div>
      </Card>
      
      {/* Event detail dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-md">
          {renderEventDetails()}
        </DialogContent>
      </Dialog>
    </>
  );
};
