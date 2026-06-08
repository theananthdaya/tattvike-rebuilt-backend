# Unified Layout System

## Overview

The Unified Layout System eliminates code duplication across different user roles (Student, Teacher, Platform Admin) by providing a single, configurable layout component that handles all responsive behavior and navigation patterns.

## Architecture

```
UnifiedLayout (Core responsive logic)
├── RoleBasedLayouts (Role-specific wrappers)
│   ├── StudentLayout
│   ├── TeacherLayout
│   └── PlatformAdminLayout
└── UnifiedSidebar (Role-specific navigation)
```

## Benefits

- **No Code Duplication**: Single source of truth for layout logic
- **Consistent Behavior**: Same responsive behavior across all roles
- **Easy Maintenance**: Changes to layout logic only need to be made in one place
- **Role-Specific Customization**: Navigation items and branding can be customized per role
- **Responsive Design**: Built-in mobile, tablet, and desktop layouts

## Usage

### For New Components

```tsx
import { StudentLayout } from '@/components/layout/RoleBasedLayouts';

export default function MyStudentPage() {
  return (
    <StudentLayout>
      <div>Your content here</div>
    </StudentLayout>
  );
}
```

### For Teacher Components

```tsx
import { TeacherLayout } from '@/components/layout/RoleBasedLayouts';

export default function MyTeacherPage() {
  return (
    <TeacherLayout>
      <div>Your content here</div>
    </TeacherLayout>
  );
}
```

### For Platform Admin Components

```tsx
import { PlatformAdminLayout } from '@/components/layout/RoleBasedLayouts';

export default function MyAdminPage() {
  return (
    <PlatformAdminLayout>
      <div>Your content here</div>
    </PlatformAdminLayout>
  );
}
```

## Migration Guide

### From Old Layouts

**Before (Duplicated Code):**
```tsx
// Old way - each role had its own layout
import { PlatformAdminLayout } from '@/components/layout/PlatformAdminLayout';

export default function MyPage() {
  return (
    <PlatformAdminLayout>
      <div>Content</div>
    </PlatformAdminLayout>
  );
}
```

**After (Unified System):**
```tsx
// New way - uses unified system
import { PlatformAdminLayout } from '@/components/layout/RoleBasedLayouts';

export default function MyPage() {
  return (
    <PlatformAdminLayout>
      <div>Content</div>
    </PlatformAdminLayout>
  );
}
```

## Customization

### Adding New Navigation Items

To add new navigation items for a role, modify the `getNavItems()` function in `UnifiedSidebar.tsx`:

```tsx
case 'teacher':
  return [
    // ... existing items
    { icon: NewIcon, label: "New Feature", path: "/teacher/new-feature" },
  ];
```

### Custom Branding

You can override the default branding by passing a `title` prop:

```tsx
<StudentLayout title="Custom App Name">
  {children}
</StudentLayout>
```

## Responsive Behavior

- **Mobile**: Bottom navigation with full-width content
- **Tablet**: Left sidebar (collapsible) with medium padding
- **Desktop**: Left sidebar (collapsible) with large padding

## Sidebar States

- **Expanded**: 256px width, shows full labels and icons
- **Collapsed**: 64px width, shows only icons
- **Smooth transitions** between states

## File Structure

```
src/components/layout/
├── UnifiedLayout.tsx          # Core responsive layout logic
├── UnifiedSidebar.tsx         # Role-specific navigation
├── RoleBasedLayouts.tsx       # Role-specific layout wrappers
├── PlatformAdminLayout.tsx    # Deprecated (backward compatibility)
├── AppLayout.tsx              # Legacy student layout
├── TeacherSidebar.tsx         # Legacy teacher sidebar
├── Sidebar.tsx                # Legacy student sidebar
└── README.md                  # This documentation
```

## Future Enhancements

- [ ] Theme customization per role
- [ ] Advanced navigation patterns (breadcrumbs, tabs)
- [ ] Customizable sidebar widths
- [ ] Role-based content areas
- [ ] Accessibility improvements
