import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  User, 
  Mail, 
  Phone, 
  Calendar, 
  BookOpen, 
  Edit, 
  Trash2, 
  Eye 
} from 'lucide-react';
import { UIPlatformTeacherSummary } from '@/lib/types/uiModels';

interface PlatformTeacherCardProps {
  teacher: UIPlatformTeacherSummary;
  onView?: (teacherId: string) => void;
  onEdit?: (teacherId: string) => void;
  onDelete?: (teacherId: string) => void;
}

export function PlatformTeacherCard({ 
  teacher, 
  onView, 
  onEdit, 
  onDelete 
}: PlatformTeacherCardProps) {
  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'active':
        return 'default';
      case 'inactive':
        return 'secondary';
      case 'suspended':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-3">
            <Avatar className="h-12 w-12">
              <AvatarImage src={teacher.avatar_url} alt={teacher.full_name} />
              <AvatarFallback>{getInitials(teacher.full_name)}</AvatarFallback>
            </Avatar>
            <div>
              <CardTitle className="text-lg">{teacher.full_name}</CardTitle>
              <div className="flex items-center space-x-2 mt-1">
                <Badge variant={getStatusBadgeVariant(teacher.status)}>
                  {teacher.status}
                </Badge>
                {teacher.experience_years && (
                  <span className="text-sm text-muted-foreground">
                    {teacher.experience_years} years exp
                  </span>
                )}
              </div>
            </div>
          </div>
          <div className="flex space-x-1">
            {onView && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => onView(teacher.id)}
              >
                <Eye className="h-4 w-4" />
              </Button>
            )}
            {onEdit && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => onEdit(teacher.id)}
              >
                <Edit className="h-4 w-4" />
              </Button>
            )}
            {onDelete && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => onDelete(teacher.id)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="pt-0">
        <div className="space-y-3">
          {/* Contact Information */}
          <div className="space-y-2">
            {teacher.username && (
              <div className="flex items-center space-x-2 text-sm">
                <User className="h-4 w-4 text-muted-foreground" />
                <span className="font-mono">{teacher.username}</span>
              </div>
            )}
            
            {teacher.contact_email && (
              <div className="flex items-center space-x-2 text-sm">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span className="truncate">{teacher.contact_email}</span>
              </div>
            )}
            
            {teacher.contact_phone && (
              <div className="flex items-center space-x-2 text-sm">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span>{teacher.contact_phone}</span>
              </div>
            )}
          </div>

          {/* Qualifications */}
          {teacher.qualifications && (
            <div className="text-sm">
              <span className="font-medium">Qualifications:</span>
              <p className="text-muted-foreground mt-1 line-clamp-2">
                {teacher.qualifications}
              </p>
            </div>
          )}

          {/* Subject Assignment Stats */}
          <div className="flex items-center justify-between pt-2 border-t">
            <div className="flex items-center space-x-2 text-sm">
              <BookOpen className="h-4 w-4 text-muted-foreground" />
              <span>
                {teacher.assignedSubjects} of {teacher.totalSubjects} subjects
              </span>
            </div>
            
            {teacher.lastActive && (
              <div className="flex items-center space-x-1 text-xs text-muted-foreground">
                <Calendar className="h-3 w-3" />
                <span>
                  {new Date(teacher.lastActive).toLocaleDateString()}
                </span>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
