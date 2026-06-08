import React from 'react';
import { ParentLayout } from '@/components/layout/RoleBasedLayouts';
import { ThreadViewer } from '@/components/parent/ThreadViewer';
import { useParams } from 'react-router-dom';

export default function ThreadViewerPage() {
  const { threadId } = useParams<{ threadId: string }>();

  if (!threadId) {
    return (
      <ParentLayout>
        <div className="flex items-center justify-center h-64">
          <p className="text-muted-foreground">Thread ID is required</p>
        </div>
      </ParentLayout>
    );
  }

  return (
    <ParentLayout>
      <div className="h-[calc(100vh-4rem)]">
        <ThreadViewer threadId={threadId} />
      </div>
    </ParentLayout>
  );
}


