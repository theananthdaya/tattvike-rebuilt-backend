# User Management System

## Overview

The user management system implements role-based access control with secure user creation using email invitations. Users receive invitation emails and set their own passwords - admins never see or know user passwords.

## Features

1. **Role-Based User Creation**
   - Platform Admin can create: `platform_admin`, `platform_teacher`, `school_admin`
   - School Admin can create: `school_teacher`, `student`

2. **Secure Invitation Flow**
   - Users receive invitation emails with secure links
   - Users set their own passwords when accepting invitations
   - Admins never see or know user passwords
   - Clean UX for invited users

3. **Forced Password Change on First Login**
   - All new users must set their password when accepting invitation
   - Users cannot access the application until password is set

4. **School Teacher Management**
   - School teachers have same fields as platform teachers: first_name, last_name, contact_email, contact_phone, qualifications, experience_years, specializations (array), bio
   - Teachers can be created without subject assignments
   - Subject assignments are done separately after teacher creation
   - Teachers can be assigned to multiple grade-subject combinations
   - One teacher per subject (via teacher_id in school_grade_subject table)
   - Subject assignment: Select grade → Show subjects already enabled for that grade → Assign teacher
   - Grade sections are represented in the grade field itself (e.g., "10" or "10A")

## Architecture

### Security Model

- **Edge Functions**: All user creation operations use Supabase Edge Functions
- **Service Role Key**: Never exposed to frontend, only used server-side
- **Authorization**: Role-based permissions enforced at Edge Function level

### Components

1. **Edge Function** (`supabase/functions/create-user/index.ts`)
   - Handles secure user creation via `inviteUserByEmail()`
   - Validates creator permissions
   - Sends invitation emails with secure links
   - Sets `must_change_password` flag in user metadata

2. **User Management Service** (`src/services/userManagementService.ts`)
   - Frontend service for calling Edge Functions
   - Handles password change status checks
   - Marks password as changed after setup

3. **Accept Invitation Page** (`src/pages/AcceptInvitationPage.tsx`)
   - Handles invitation link clicks from email
   - Validates invitation tokens
   - Allows users to set their password
   - Marks password as changed after setup

4. **Change Password Page** (`src/pages/ChangePasswordPage.tsx`)
   - Regular password change for existing users
   - First login password change (if needed)

## User Creation Flow

```
1. Admin creates user via UI
   ↓
2. Frontend calls userManagementService.createUser()
   ↓
3. Service calls Edge Function with auth token
   ↓
4. Edge Function:
   - Validates creator role permissions
   - Calls inviteUserByEmail() to send invitation
   - Creates profile record
   - Sets must_change_password=true in user metadata
   ↓
5. Returns created user profile (invitation email sent)
   ↓
6. User receives invitation email with secure link
```

## Invitation Acceptance Flow

```
1. User clicks invitation link in email
   ↓
2. Supabase verifies token and redirects to /accept-invitation
   ↓
3. AcceptInvitationPage:
   - Validates invitation tokens (from hash fragment)
   - Sets user session
   - Shows password setup form
   ↓
4. User sets their password
   ↓
5. markPasswordChanged() removes must_change_password flag
   ↓
6. Redirects to dashboard
```

## Deployment

### 1. Deploy Edge Function

```bash
# Install Supabase CLI
npm install -g supabase

# Login to Supabase
supabase login

# Link to your project
supabase link --project-ref your-project-ref

# Deploy the function
supabase functions deploy create-user
```

### 2. Set Environment Variables

In Supabase Dashboard → Project Settings → Edge Functions → Secrets:

- `SUPABASE_URL`: Your Supabase project URL
- `SUPABASE_SERVICE_ROLE_KEY`: Your service role key (keep secret!)
- `APP_URL`: Your frontend URL (e.g., `http://localhost:8080` or production URL)

### 3. Configure CORS (if needed)

The Edge Function includes CORS headers. For production, update `corsHeaders` to restrict origins:

```typescript
const corsHeaders = {
  'Access-Control-Allow-Origin': 'https://yourdomain.com',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}
```

## Usage Examples

### Creating a Platform Teacher (Platform Admin)

```typescript
import { createUser } from '@/services/userManagementService';

const newTeacher = await createUser({
  first_name: 'John',
  last_name: 'Doe',
  contact_email: 'john.doe@example.com',
  role: 'platform_teacher',
  qualifications: 'M.Sc. Mathematics',
  experience_years: 5
});

// Invitation email sent to john.doe@example.com
// User will set their own password when accepting invitation
```

### Creating a School Teacher (School Admin)

```typescript
const newTeacher = await createUser({
  first_name: 'Jane',
  last_name: 'Smith',
  contact_email: 'jane.smith@school.com',
  role: 'school_teacher',
  school_id: 'school-uuid-here',
  contact_phone: '+91 98765 43210',
  qualifications: 'B.Ed, M.Sc Mathematics',
  experience_years: 5,
  specializations: ['Algebra', 'Geometry'],
  bio: 'Experienced mathematics teacher with 5 years of teaching experience.'
});

// Invitation email sent to jane.smith@school.com
// Note: Subject assignments are done separately after teacher creation
// via assignSubjectToTeacher() function
```

### Creating a Student (School Admin)

```typescript
const newStudent = await createUser({
  first_name: 'Alice',
  last_name: 'Johnson',
  contact_email: 'alice.johnson@school.com',
  role: 'student',
  school_id: 'school-uuid-here',
  grade: 9
});

// Invitation email sent to alice.johnson@school.com
```

## Role Permissions Matrix

| Creator Role | Can Create |
|-------------|------------|
| `platform_admin` | `platform_admin`, `platform_teacher`, `school_admin` |
| `school_admin` | `school_teacher`, `student` |

## Security Considerations

1. **Service Role Key**: Never expose in frontend code, only used in Edge Functions
2. **Password Security**: Admins never see or know user passwords
3. **Invitation Links**: Secure, time-limited tokens in email links
4. **Password Change**: Enforced on first login, cannot be bypassed
5. **Authorization**: All operations validated at Edge Function level
6. **School Isolation**: School admins can only create users for their school

## Configuration Checklist

### Required Supabase Settings

1. **Site URL** (for email template text):
   - Go to: Project Settings → Authentication → URL Configuration
   - Set Site URL to: `http://localhost:8080` (dev) or your production URL
   - This affects the text in invitation emails

2. **Edge Function Secrets**:
   - Go to: Project Settings → Edge Functions → Secrets
   - Set `APP_URL`: `http://localhost:8080` (dev) or production URL
   - `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are auto-injected

3. **Email Templates** (Optional):
   - Go to: Authentication → Email Templates
   - Customize the "Invite" template if needed
   - Default template uses `{{ .SiteURL }}` variable

## School Teacher Subject Assignment

### Assignment Process

1. **Create Teacher**: School admin creates teacher with personal details, qualifications, experience, specializations, and bio
2. **Assign Subjects**: After creation, school admin assigns subjects to teacher:
   - Select grade (shows grades enabled for the school)
   - System displays subjects already enabled for that grade (from `school_grade_subject` table with status 'assigned' or 'in_use')
   - Select one or more subjects to assign to teacher
   - Each subject assignment updates `school_grade_subject.teacher_id` field

### Assignment Rules

- One teacher per subject (one-to-one via `teacher_id` in `school_grade_subject`)
- Teachers can be assigned to multiple grade-subject combinations
- Only subjects already enabled for the school's grade can be assigned
- Teachers can be created without any subject assignments initially
- Subject assignments can be added or removed after teacher creation

### Data Model

- `school_grade_subject.teacher_id` links teacher to subject
- `school_grade_subject.status` must be 'assigned' or 'in_use' for assignment
- Grade sections are represented in `school_grade.grade` field (e.g., "10" or "10A")

## Future Enhancements

- [ ] Password expiration policies
- [ ] Password strength requirements
- [ ] Audit logging for user creation
- [ ] Bulk user import (CSV) - Planned for School Admin to upload teachers and students
- [ ] Resend invitation functionality



