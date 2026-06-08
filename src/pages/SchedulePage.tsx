import { useState, useEffect } from "react";
import { StudentLayout } from "@/components/layout/RoleBasedLayouts";
import {
  ScheduleCalendar,
  ActionReminder,
  CalendarEvent,
} from "@/components/schedule/ScheduleCalendar";
import { UpcomingExams } from "@/components/schedule/UpcomingExams";
import { ActionReminders } from "@/components/schedule/ActionReminders";
import { useScheduleData } from "@/hooks/useScheduleData";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";

const SchedulePage = () => {
  const { data, isLoading, error } = useScheduleData();
  const [events, setEvents] = useState<CalendarEvent[]>([]);

  useEffect(() => {
    if (data.events.length > 0) {
      setEvents(data.events);
    }
  }, [data.events]);

  const handleActionComplete = (id: string) => {
    setEvents((prev) => {
      const source = prev.length > 0 ? prev : data.events;
      return source.map((event) =>
        "id" in event &&
        event.id === id &&
        (event.type === "action" || event.type === "reminder")
          ? { ...event, status: "completed" as const }
          : event
      );
    });
    toast.success("Item marked as complete", {
      description: "The action item has been completed successfully.",
    });
  };

  const displayEvents = events.length > 0 ? events : data.events;

  const pendingActions = displayEvents.filter(
    (event) =>
      (event.type === "action" || event.type === "reminder") &&
      event.status === "pending"
  ) as ActionReminder[];

  return (
    <StudentLayout>
      <div className="mb-6">
        <h1 className="text-3xl md:text-4xl font-bold">Schedule</h1>
        <p className="mt-2 text-muted-foreground">
          Your academic calendar and upcoming events
        </p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 lg:grid-cols-10 gap-6">
          <div className="lg:col-span-7 space-y-6">
            <Skeleton className="h-[400px] w-full" />
            <Skeleton className="h-[280px] w-full" />
          </div>
          <div className="lg:col-span-3">
            <Skeleton className="h-[300px] w-full" />
          </div>
        </div>
      ) : error ? (
        <div className="text-center py-12">
          <p className="text-destructive mb-2">Failed to load schedule.</p>
          <p className="text-sm text-muted-foreground">{error.message}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-10 gap-6">
          <div className="lg:col-span-7 flex flex-col space-y-0">
            <div>
              <ScheduleCalendar
                events={displayEvents}
                onActionComplete={handleActionComplete}
              />
            </div>
            <div className="mt-6">
              <UpcomingExams exams={data.subjectExams} />
            </div>
          </div>
          <div className="lg:col-span-3">
            <div className="h-full">
              <ActionReminders
                actions={pendingActions}
                onActionComplete={handleActionComplete}
              />
            </div>
          </div>
        </div>
      )}
    </StudentLayout>
  );
};

export default SchedulePage;
