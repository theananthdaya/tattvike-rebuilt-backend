import React, { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Plus, Users, Edit, Trash2 } from 'lucide-react';
import { useSchoolAdmins } from '@/hooks/useSchoolManagement';
import { UiProfile } from '@/lib/types/uiModels';
import { CreateSchoolAdminDialog } from './CreateSchoolAdminDialog';
import { EditSchoolAdminDialog } from './EditSchoolAdminDialog';

interface ManageSchoolAdminsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  schoolId: string;
  schoolName: string;
}

/**
 * Dialog for platform admin to view, add, edit, and delete school admins for a school.
 */
export function ManageSchoolAdminsDialog({
  open,
  onOpenChange,
  schoolId,
  schoolName
}: ManageSchoolAdminsDialogProps) {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingAdmin, setEditingAdmin] = useState<UiProfile | null>(null);

  const {
    admins,
    isLoadingAdmins,
    updateAdmin,
    deleteAdmin,
    isUpdatingAdmin,
    isDeletingAdmin,
    refetchAdmins
  } = useSchoolAdmins(open ? schoolId : null);

  const handleDelete = (admin: UiProfile) => {
    const name = [admin.first_name, admin.last_name].filter(Boolean).join(' ') || admin.contact_email || 'This admin';
    if (confirm(`Remove ${name} as school admin? They will no longer have access to this school.`)) {
      deleteAdmin(admin.id);
    }
  };

  const handleAddSuccess = () => {
    refetchAdmins();
    setIsAddDialogOpen(false);
  };

  const handleEditSuccess = () => {
    refetchAdmins();
    setEditingAdmin(null);
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Manage School Admins</DialogTitle>
            <DialogDescription>
              View and manage admins for {schoolName}. School admins can manage teachers, students, and school settings.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex justify-end">
              <Button onClick={() => setIsAddDialogOpen(true)} size="sm">
                <Plus className="h-4 w-4 mr-2" />
                Add Admin
              </Button>
            </div>
            {isLoadingAdmins ? (
              <p className="text-sm text-muted-foreground">Loading admins...</p>
            ) : admins.length === 0 ? (
              <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
                <Users className="h-10 w-10 mx-auto mb-2 opacity-50" />
                <p>No school admins yet.</p>
                <p className="mt-1">Add an admin to let them manage this school.</p>
                <Button className="mt-3" variant="outline" size="sm" onClick={() => setIsAddDialogOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Admin
                </Button>
              </div>
            ) : (
              <ul className="space-y-2">
                {admins.map((admin) => (
                  <li
                    key={admin.id}
                    className="flex items-center justify-between rounded-lg border px-3 py-2 text-sm"
                  >
                    <div>
                      <p className="font-medium">
                        {[admin.first_name, admin.last_name].filter(Boolean).join(' ') || 'Unnamed'}
                      </p>
                      <p className="text-muted-foreground">{admin.contact_email || admin.username || '—'}</p>
                      {admin.status && admin.status !== 'active' && (
                        <span className="inline-flex items-center mt-1 px-2 py-0.5 rounded text-xs font-medium bg-amber-100 text-amber-800">
                          {admin.status}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => setEditingAdmin(admin)}
                        title="Edit"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-red-600 hover:text-red-700"
                        onClick={() => handleDelete(admin)}
                        disabled={isDeletingAdmin}
                        title="Remove admin"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {isAddDialogOpen && (
        <CreateSchoolAdminDialog
          open={isAddDialogOpen}
          onOpenChange={setIsAddDialogOpen}
          schoolId={schoolId}
          schoolName={schoolName}
          onSuccess={handleAddSuccess}
        />
      )}

      <EditSchoolAdminDialog
        open={!!editingAdmin}
        onOpenChange={(open) => !open && setEditingAdmin(null)}
        admin={editingAdmin}
        onSuccess={handleEditSuccess}
        onUpdate={updateAdmin}
        isUpdating={isUpdatingAdmin}
      />
    </>
  );
}
