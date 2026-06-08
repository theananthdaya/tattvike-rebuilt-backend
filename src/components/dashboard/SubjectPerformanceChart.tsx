
import { 
  ChartContainer,
  ChartLegend, 
  ChartLegendContent, 
  ChartTooltip, 
  ChartTooltipContent 
} from "@/components/ui/chart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from "recharts";

type PerformanceDataPoint = {
  subject: string;
  completion: number;
  target: number;
};

export const SubjectPerformanceChart = () => {
  // Mock data - would come from API
  const performanceData: PerformanceDataPoint[] = [
    { subject: "Math", completion: 65, target: 75 },
    { subject: "Physics", completion: 50, target: 70 },
    { subject: "Chemistry", completion: 80, target: 70 },
    { subject: "Biology", completion: 45, target: 65 },
    { subject: "English", completion: 90, target: 80 },
  ];

  const chartConfig = {
    completion: {
      label: "Your Progress",
      theme: {
        light: "hsl(var(--chart-1))",
        dark: "hsl(var(--chart-1))",
      },
    },
    target: {
      label: "Target",
      theme: {
        light: "hsl(var(--chart-2))",
        dark: "hsl(var(--chart-2))",
      },
    },
  };

  return (
    <Card className="col-span-2">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-semibold">Subject Performance</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[200px]">
          <ChartContainer config={chartConfig}>
            {/* Wrap BarChart in a fragment to satisfy the children type requirement */}
            <>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={performanceData}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                  barGap={4}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="subject"
                    tickLine={false}
                    axisLine={false}
                    fontSize={12}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    fontSize={12}
                    tickFormatter={(value) => `${value}%`}
                  />
                  <ChartTooltip
                    content={
                      <ChartTooltipContent 
                        labelKey="subject" 
                        nameKey="dataKey" 
                      />
                    }
                  />
                  <Bar
                    dataKey="completion"
                    fill="var(--color-completion)"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="target"
                    fill="var(--color-target)"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
              <ChartLegend
                content={<ChartLegendContent nameKey="dataKey" />}
              />
            </>
          </ChartContainer>
        </div>
      </CardContent>
    </Card>
  );
};
