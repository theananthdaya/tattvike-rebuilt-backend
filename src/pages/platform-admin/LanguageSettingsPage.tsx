import React, { useState } from 'react';
import { PlatformAdminLayout } from '@/components/layout/RoleBasedLayouts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Plus, Globe, Languages, Settings, CheckCircle, AlertCircle } from 'lucide-react';
import { useLanguageManagement } from '@/hooks/useLanguageManagement';
import { CreateLanguageDialog } from '@/components/platform-admin/CreateLanguageDialog';
import { EditLanguageDialog } from '@/components/platform-admin/EditLanguageDialog';

export default function LanguageSettingsPage() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingLanguage, setEditingLanguage] = useState<any>(null);

  const {
    languages,
    languageSummaries,
    isLoadingLanguages,
    languagesError,
    deleteLanguage
  } = useLanguageManagement();

  const handleEditLanguage = (language: any) => {
    setEditingLanguage(language);
  };

  const handleDeleteLanguage = async (languageId: string) => {
    if (confirm('Are you sure you want to delete this language? This will affect all associated content.')) {
      try {
        await deleteLanguage(languageId);
      } catch (error) {
        console.error('Error deleting language:', error);
      }
    }
  };

  const handleCloseEditDialog = () => {
    setEditingLanguage(null);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">Active</span>;
      case 'pending':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">Pending</span>;
      case 'inactive':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">Inactive</span>;
      default:
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">Unknown</span>;
    }
  };

  const getAISupportBadge = (aiSupport: boolean) => {
    return aiSupport ? (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
        <CheckCircle className="h-3 w-3 mr-1" />
        AI Supported
      </span>
    ) : (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
        <AlertCircle className="h-3 w-3 mr-1" />
        Manual Only
      </span>
    );
  };

  if (isLoadingLanguages) {
    return (
      <PlatformAdminLayout>
        <div className="mb-8">
          <Skeleton className="h-8 w-64 mb-4" />
          <Skeleton className="h-6 w-96" />
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-6 w-32 mb-2" />
                <Skeleton className="h-4 w-48" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-4 w-24 mb-2" />
                <Skeleton className="h-4 w-32" />
              </CardContent>
            </Card>
          ))}
        </div>
      </PlatformAdminLayout>
    );
  }

  if (languagesError) {
    return (
      <PlatformAdminLayout>
        <div className="mb-8">
          <h1 className="text-4xl font-bold">Language Settings</h1>
          <p className="mt-2 text-muted-foreground">
            Configure multi-language support for the platform
          </p>
        </div>
        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <p className="text-red-600 mb-4">Error loading languages: {languagesError.message}</p>
              <Button onClick={() => window.location.reload()}>Retry</Button>
            </div>
          </CardContent>
        </Card>
      </PlatformAdminLayout>
    );
  }

  return (
    <PlatformAdminLayout>
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold">Language Settings</h1>
            <p className="mt-2 text-muted-foreground">
              Configure multi-language support for the platform
            </p>
          </div>
          <Button onClick={() => setIsCreateDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Add Language
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-6 md:grid-cols-4 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2">
              <Globe className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm text-muted-foreground">Total Languages</p>
                <p className="text-2xl font-bold">{languages.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm text-muted-foreground">Active Languages</p>
                <p className="text-2xl font-bold">
                  {languages.filter(lang => lang.status === 'active').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2">
              <Languages className="h-5 w-5 text-purple-600" />
              <div>
                <p className="text-sm text-muted-foreground">AI Supported Languages</p>
                <p className="text-2xl font-bold">
                  {languages.filter(lang => lang.ai_support).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2">
              <div className="h-5 w-5 text-orange-600">📊</div>
              <div>
                <p className="text-sm text-muted-foreground">AI Supported Languages</p>
                <p className="text-2xl font-bold">
                  {languages.filter(lang => lang.ai_support).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Languages List */}
      <div className="space-y-6">
        {languages.length === 0 ? (
          <Card>
            <CardContent className="p-12">
              <div className="text-center">
                <Globe className="h-16 w-16 mx-auto mb-4 text-gray-400" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No languages configured yet</h3>
                <p className="text-gray-600 mb-4">
                  Get started by adding your first language to the platform.
                </p>
                <Button onClick={() => setIsCreateDialogOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add First Language
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          languages.map((language) => (
            <Card key={language.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 brand-gradient rounded-lg flex items-center justify-center font-bold text-lg">
                      {language.code.toUpperCase()}
                    </div>
                    <div>
                      <CardTitle className="text-xl">{language.name}</CardTitle>
                      <p className="text-sm text-muted-foreground">{language.native_name}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {getStatusBadge(language.status)}
                    {getAISupportBadge(language.ai_support)}
                    {language.is_default && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                        Default
                      </span>
                    )}
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEditLanguage(language)}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteLanguage(language.id)}
                        className="text-red-600 hover:text-red-700"
                        disabled={language.is_default}
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Settings className="h-4 w-4 text-gray-600" />
                      <span className="text-sm font-medium">Language Code</span>
                    </div>
                    <p className="text-sm text-muted-foreground">{language.code}</p>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <div className="h-4 w-4 text-gray-600">📚</div>
                      <span className="text-sm font-medium">AI Support</span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {language.ai_support ? 'Full AI Support' : 'Manual Translation Only'}
                    </p>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <div className="h-4 w-4 text-gray-600">📅</div>
                      <span className="text-sm font-medium">Last Updated</span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {new Date(language.last_updated || language.updated_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                
                <div className="mt-4 pt-4 border-t">
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span>Language ID: {language.id}</span>
                    {language.is_default && (
                      <span className="text-purple-600 font-medium">This is the default language</span>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Create Language Dialog */}
      {isCreateDialogOpen && (
        <CreateLanguageDialog
          open={isCreateDialogOpen}
          onOpenChange={setIsCreateDialogOpen}
        />
      )}

      {/* Edit Language Dialog */}
      {editingLanguage && (
        <EditLanguageDialog
          open={!!editingLanguage}
          onOpenChange={handleCloseEditDialog}
          language={editingLanguage}
        />
      )}
    </PlatformAdminLayout>
  );
}
