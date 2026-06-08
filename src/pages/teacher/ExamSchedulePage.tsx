import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, Clock, Users, BookOpen, Plus } from 'lucide-react';

export default function ExamSchedulePage() {
  // Mock data - in real app this would come from the service
  const mockExams = [
    {
      id: 1,
      name: "Mathematics Mid-Term",
      subject: "Mathematics",
      date: "2024-02-15",
      time: "09:00 AM",
      duration: "2 hours",
      students: 45,
      status: "upcoming",
      topics: ["Algebra", "Geometry", "Trigonometry"]
    },
    {
      id: 2,
      name: "Science Unit Test",
      subject: "Science",
      date: "2024-02-20",
      time: "10:30 AM",
      duration: "1.5 hours",
      students: 38,
      status: "upcoming",
      topics: ["Physics", "Chemistry", "Biology"]
    },
    {
      id: 3,
      name: "English Literature Final",
      subject: "English",
      date: "2024-02-10",
      time: "02:00 PM",
      duration: "3 hours",
      students: 42,
      status: "completed",
      topics: ["Poetry", "Novels", "Drama"]
    },
    {
      id: 4,
      name: "History Chapter Test",
      subject: "History",
      date: "2024-02-25",
      time: "11:00 AM",
      duration: "1 hour",
      students: 25,
      status: "upcoming",
      topics: ["World War II", "Cold War"]
    }
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'upcoming':
        return <Badge className="bg-blue-100 text-blue-800">Upcoming</Badge>;
      case 'completed':
        return <Badge className="bg-green-100 text-green-800">Completed</Badge>;
      case 'cancelled':
        return <Badge className="bg-red-100 text-red-800">Cancelled</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Exam Schedule</h1>
          <p className="text-gray-600 mt-2">View and manage upcoming and completed exams</p>
        </div>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Schedule New Exam
        </Button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Exams</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockExams.length}</div>
            <p className="text-xs text-muted-foreground">
              This semester
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Upcoming</CardTitle>
            <Clock className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {mockExams.filter(exam => exam.status === 'upcoming').length}
            </div>
            <p className="text-xs text-muted-foreground">
              Scheduled exams
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <Calendar className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {mockExams.filter(exam => exam.status === 'completed').length}
            </div>
            <p className="text-xs text-muted-foreground">
              Finished exams
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Students</CardTitle>
            <Users className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">
              {mockExams.reduce((sum, exam) => sum + exam.students, 0)}
            </div>
            <p className="text-xs text-muted-foreground">
              Across all exams
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Exam List */}
      <Card>
        <CardHeader>
          <CardTitle>Exam Schedule</CardTitle>
          <CardDescription>
            All scheduled and completed exams for your subjects
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {mockExams.map((exam) => (
              <div key={exam.id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="text-lg font-semibold">{exam.name}</h3>
                      {getStatusBadge(exam.status)}
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <BookOpen className="h-4 w-4" />
                          <span>{exam.subject}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Calendar className="h-4 w-4" />
                          <span>{formatDate(exam.date)}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Clock className="h-4 w-4" />
                          <span>{exam.time} ({exam.duration})</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Users className="h-4 w-4" />
                          <span>{exam.students} students</span>
                        </div>
                      </div>
                      
                      <div>
                        <p className="text-sm font-medium text-gray-700 mb-1">Topics Covered:</p>
                        <div className="flex flex-wrap gap-1">
                          {exam.topics.map((topic, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {topic}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex gap-2 ml-4">
                    {exam.status === 'upcoming' && (
                      <>
                        <Button size="sm" variant="outline">
                          Edit
                        </Button>
                        <Button size="sm" variant="outline">
                          View Details
                        </Button>
                      </>
                    )}
                    {exam.status === 'completed' && (
                      <Button size="sm" variant="outline">
                        View Results
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex gap-3">
        <Button variant="outline">
          <Calendar className="h-4 w-4 mr-2" />
          Export Schedule
        </Button>
        <Button variant="outline">
          <Users className="h-4 w-4 mr-2" />
          Manage Students
        </Button>
        <Button variant="outline">
          <BookOpen className="h-4 w-4 mr-2" />
          View Past Exams
        </Button>
      </div>
    </div>
  );
}
