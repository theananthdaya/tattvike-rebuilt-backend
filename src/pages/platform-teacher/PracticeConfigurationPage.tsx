import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PlatformTeacherLayout } from '@/components/layout/RoleBasedLayouts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tooltip, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip';
import { usePracticeConfiguration } from '@/hooks/usePracticeConfiguration';
import { useAuth } from '@/hooks/useAuth';
import { UIPracticeConfiguration, UIPracticeConfigurationCreateRequest, UIPracticeConfigurationUpdateRequest } from '@/lib/types/uiModels';
import { PracticeConfigurationDialog } from '@/components/platform-teacher/PracticeConfigurationDialog';
import { PracticeConfigurationMappingDialog } from '@/components/platform-teacher/PracticeConfigurationMappingDialog';
import { PracticeConfigurationUsageView } from '@/components/platform-teacher/PracticeConfigurationUsageView';
import { 
  ArrowLeft, 
  Plus, 
  Settings, 
  Trash2, 
  Eye, 
  Search,
  Calendar,
  Target,
  Link2
} from 'lucide-react';

/**
 * Practice Configuration Management Page
 * Allows Platform Teachers to create and manage practice configurations
 */
export function PracticeConfigurationPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const platformTeacherId = user?.id || '';

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<'Daily' | 'Exam' | 'all'>('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingConfiguration, setEditingConfiguration] = useState<UIPracticeConfiguration | null>(null);
  const [mappingDialogOpen, setMappingDialogOpen] = useState(false);
  const [mappingConfiguration, setMappingConfiguration] = useState<UIPracticeConfiguration | null>(null);
  const [usageViewOpen, setUsageViewOpen] = useState(false);
  const [usageConfiguration, setUsageConfiguration] = useState<UIPracticeConfiguration | null>(null);

  const {
    usePracticeConfigurations,
    createConfiguration,
    updateConfiguration,
    deleteConfiguration,
    isCreating,
    isUpdating,
    isDeleting
  } = usePracticeConfiguration(platformTeacherId);

  // Fetch configurations
  const { data: allConfigs = [], isLoading, error } = usePracticeConfigurations();
  const { data: dailyConfigs = [] } = usePracticeConfigurations('Daily');
  const { data: examConfigs = [] } = usePracticeConfigurations('Exam');

  // Filter configurations based on search and type
  const filteredConfigs = React.useMemo(() => {
    let configs = allConfigs;

    // Filter by type
    if (selectedType === 'Daily') {
      configs = dailyConfigs;
    } else if (selectedType === 'Exam') {
      configs = examConfigs;
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      configs = configs.filter(config => 
        config.id.toLowerCase().includes(query) ||
        `${config.type} - ${config.totalMarks} marks`.toLowerCase().includes(query)
      );
    }

    return configs;
  }, [allConfigs, dailyConfigs, examConfigs, selectedType, searchQuery]);

  const handleCreate = () => {
    setEditingConfiguration(null);
    setDialogOpen(true);
  };

  const handleEdit = (configId: string) => {
    const config = allConfigs.find(c => c.id === configId);
    if (config) {
      setEditingConfiguration(config);
      setDialogOpen(true);
    }
  };

  const handleCreateSubmit = (request: UIPracticeConfigurationCreateRequest) => {
    createConfiguration(request);
    setDialogOpen(false);
  };

  const handleUpdateSubmit = (request: UIPracticeConfigurationUpdateRequest) => {
    updateConfiguration({ configId: request.id, updates: request });
    setDialogOpen(false);
  };

  const handleDelete = async (configId: string) => {
    if (window.confirm('Are you sure you want to delete this practice configuration?')) {
      deleteConfiguration(configId);
    }
  };

  const handleViewUsage = (configId: string) => {
    const config = allConfigs.find(c => c.id === configId);
    if (config) {
      setUsageConfiguration(config);
      setUsageViewOpen(true);
    }
  };

  const handleBulkMap = (configId: string) => {
    const config = allConfigs.find(c => c.id === configId);
    if (config) {
      setMappingConfiguration(config);
      setMappingDialogOpen(true);
    }
  };

  if (isLoading) {
    return (
      <PlatformTeacherLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-lg text-gray-600">Loading practice configurations...</div>
        </div>
      </PlatformTeacherLayout>
    );
  }

  if (error) {
    return (
      <PlatformTeacherLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-lg text-red-600">
            Error: {error instanceof Error ? error.message : 'Failed to load practice configurations'}
          </div>
        </div>
      </PlatformTeacherLayout>
    );
  }

  return (
    <PlatformTeacherLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => navigate('/platform-teacher')}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-gray-900">Practice Configuration Management</h1>
            <p className="text-sm text-gray-600">Create and manage practice configurations for subjects</p>
          </div>
          <Button onClick={handleCreate}>
            <Plus className="w-4 h-4 mr-2" />
            Create Configuration
          </Button>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Configurations</p>
                  <p className="text-2xl font-bold text-gray-900">{allConfigs.length}</p>
                </div>
                <div className="p-3 bg-blue-100 rounded-lg">
                  <Settings className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Daily Configurations</p>
                  <p className="text-2xl font-bold text-gray-900">{dailyConfigs.length}</p>
                </div>
                <div className="p-3 bg-green-100 rounded-lg">
                  <Calendar className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Exam Configurations</p>
                  <p className="text-2xl font-bold text-gray-900">{examConfigs.length}</p>
                </div>
                <div className="p-3 bg-purple-100 rounded-lg">
                  <Target className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters and Search */}
        <Card>
          <CardHeader>
            <CardTitle>Practice Configurations</CardTitle>
            <CardDescription>
              Manage practice configurations for daily practice and exams
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4 mb-6">
              {/* Type Filter */}
              <Tabs value={selectedType} onValueChange={(value) => setSelectedType(value as 'Daily' | 'Exam' | 'all')}>
                <TabsList>
                  <TabsTrigger value="all">All</TabsTrigger>
                  <TabsTrigger value="Daily">Daily</TabsTrigger>
                  <TabsTrigger value="Exam">Exam</TabsTrigger>
                </TabsList>
              </Tabs>

              {/* Search */}
              <div className="flex-1 max-w-md">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    placeholder="Search configurations..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
            </div>

            {/* Configurations List */}
            {filteredConfigs.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                <Settings className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p>No practice configurations found</p>
                {searchQuery && (
                  <p className="text-sm mt-2">Try adjusting your search or filters</p>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredConfigs.map((config) => (
                  <PracticeConfigurationCard
                    key={config.id}
                    config={config}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                    onViewUsage={handleViewUsage}
                    onBulkMap={handleBulkMap}
                    isDeleting={isDeleting}
                  />
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Practice Configuration Dialog */}
      <PracticeConfigurationDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        configuration={editingConfiguration}
        onCreate={handleCreateSubmit}
        onUpdate={handleUpdateSubmit}
        isSubmitting={isCreating || isUpdating}
      />

      {/* Bulk Mapping Dialog */}
      <PracticeConfigurationMappingDialog
        open={mappingDialogOpen}
        onOpenChange={setMappingDialogOpen}
        configuration={mappingConfiguration}
        platformTeacherId={platformTeacherId}
        onMappingComplete={() => {
          // Refresh configurations list
          // Query invalidation is handled by the hook
        }}
      />

      {/* Usage View Dialog */}
      <Dialog open={usageViewOpen} onOpenChange={(open) => {
        setUsageViewOpen(open);
        if (!open) {
          setUsageConfiguration(null);
        }
      }}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Configuration Usage</DialogTitle>
          </DialogHeader>
          <PracticeConfigurationUsageView
            configuration={usageConfiguration}
            platformTeacherId={platformTeacherId}
            onBulkMap={() => {
              setUsageViewOpen(false);
              if (usageConfiguration) {
                setMappingConfiguration(usageConfiguration);
                setMappingDialogOpen(true);
              }
            }}
          />
        </DialogContent>
      </Dialog>
    </PlatformTeacherLayout>
  );
}

/**
 * Practice Configuration Card Component
 */
interface PracticeConfigurationCardProps {
  config: UIPracticeConfiguration;
  onEdit: (configId: string) => void;
  onDelete: (configId: string) => void;
  onViewUsage: (configId: string) => void;
  onBulkMap: (configId: string) => void;
  isDeleting: boolean;
}

function PracticeConfigurationCard({
  config,
  onEdit,
  onDelete,
  onViewUsage,
  onBulkMap,
  isDeleting
}: PracticeConfigurationCardProps) {
  return (
    <Card className="hover:shadow-md transition-shadow flex flex-col h-full">
      <CardHeader className="flex-shrink-0">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <CardTitle className="text-lg truncate">
              {config.type} Configuration
            </CardTitle>
            <CardDescription className="mt-1">
              {config.totalMarks} marks total
            </CardDescription>
          </div>
          <Badge variant={config.type === 'Daily' ? 'default' : 'secondary'} className="shrink-0">
            {config.type}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col min-w-0">
        {/* Mark Distribution */}
        <div className="space-y-3 mb-4 flex-shrink-0">
          <div className="text-sm font-medium text-gray-700">Question Distribution</div>
          <div className="grid grid-cols-5 gap-1 sm:gap-2 text-xs">
            {[
              { label: '1M', value: config.noOf1MarkQuestions, color: 'bg-blue-100 text-blue-700' },
              { label: '2M', value: config.noOf2MarkQuestions, color: 'bg-green-100 text-green-700' },
              { label: '5M', value: config.noOf5MarkQuestions, color: 'bg-yellow-100 text-yellow-700' },
              { label: '10M', value: config.noOf10MarkQuestions, color: 'bg-orange-100 text-orange-700' },
              { label: '15M', value: config.noOf15MarkQuestions, color: 'bg-red-100 text-red-700' }
            ].map((item) => (
              <div
                key={item.label}
                className={`p-1.5 sm:p-2 rounded text-center ${item.color} min-w-0`}
              >
                <div className="font-bold truncate">{item.value}</div>
                <div className="truncate">{item.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Total Time (for Exam type) */}
        {config.type === 'Exam' && config.totalTime && (
          <div className="mb-4 flex-shrink-0">
            <div className="text-sm text-gray-600">
              Total Time: {config.totalTime} minutes
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-2 pt-4 border-t mt-auto flex-shrink-0">
          {config.type === 'Daily' && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onBulkMap(config.id)}
                  className="w-9 h-9 p-0"
                >
                  <Link2 className="w-4 h-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Map to Subjects</p>
              </TooltipContent>
            </Tooltip>
          )}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onViewUsage(config.id)}
                className="w-9 h-9 p-0"
              >
                <Eye className="w-4 h-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Usage</p>
            </TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onEdit(config.id)}
                className="w-9 h-9 p-0"
              >
                <Settings className="w-4 h-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Edit configuration</p>
            </TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onDelete(config.id)}
                disabled={isDeleting}
                className="w-9 h-9 p-0"
              >
                <Trash2 className="w-4 h-4 text-red-600" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Delete configuration</p>
            </TooltipContent>
          </Tooltip>
        </div>
      </CardContent>
    </Card>
  );
}

