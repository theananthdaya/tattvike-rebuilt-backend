import { StudentDashboard } from "@/components/dashboard/StudentDashboard";
import { ErrorBoundary } from "react-error-boundary";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertCircle } from "lucide-react";
import { StudentLayout } from "@/components/layout/RoleBasedLayouts";

const ErrorFallback = ({ error, resetErrorBoundary }: { error: Error; resetErrorBoundary: () => void }) => {
  return (
    <Card className="mx-auto max-w-xl mt-8">
      <CardContent className="pt-6 flex flex-col items-center">
        <AlertCircle className="h-12 w-12 text-red-500 mb-4" />
        <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
        <p className="text-muted-foreground mb-4">
          {error.message || "An unexpected error occurred while loading the dashboard."}
        </p>
        <Button onClick={resetErrorBoundary}>Try again</Button>
      </CardContent>
    </Card>
  );
};

const Index = () => {
  return (
    <StudentLayout>
      <div className="mx-auto max-w-7xl">
        <ErrorBoundary FallbackComponent={ErrorFallback}>
          <StudentDashboard />
        </ErrorBoundary>
      </div>
    </StudentLayout>
  );
};

export default Index;
