# Student Self-Registration User Journey

## Overview
This document outlines the student self-registration process, which is required before a parent can link to the student account.

---

## Journey Map: Student Self-Registration

### **Prerequisites**
- Student has received an invitation email from a parent (optional, but recommended)
- Student has a valid email address
- Student has basic profile information ready

---

## **Journey 1: Student Registration**

### **Step 1.1: Access Registration Page**
**User Action**: Student visits registration page (via link from parent invitation email or direct access)
**System Response**: 
- Shows student registration form
- Displays: "Create Your Student Account"
- Form fields:
  - Email Address
  - Password
  - Confirm Password
  - First Name
  - Last Name
  - Grade (dropdown: 6, 7, 8, 9, 10, etc.)
  - School (optional - can be selected from list or entered)
  - Board (optional - can be selected from list)

**UI**: `StudentRegistrationPage.tsx`
**Status**: ⏳ To be implemented

---

### **Step 1.2: Fill Registration Form**
**User Action**: Student fills in all required fields
**System Response**: 
- Validates email format
- Validates password strength (min 8 characters, etc.)
- Validates password match
- Validates required fields are filled
- Shows validation errors in real-time

**UI**: Form validation
**Status**: ⏳ To be implemented

---

### **Step 1.3: Submit Registration**
**User Action**: Student clicks "Create Account" button
**System Response**: 
- Creates student account with role "student"
- Saves profile information to `profiles` table
- Sends email verification email
- Shows success message: "Account created! Please check your email to verify your account."
- Redirects to email verification page

**Backend**: `studentRegistrationService.createStudentAccount()`
**Status**: ⏳ To be implemented

---

### **Step 1.4: Email Verification**
**User Action**: Student clicks verification link in email
**System Response**: 
- Verifies email address
- Marks account as verified
- Redirects to login page
- Shows success message: "Email verified! You can now log in."

**Backend**: Email verification flow
**Status**: ⏳ To be implemented

---

## **Journey 2: Parent Invitation Handling**

### **Step 2.1: Receive Parent Invitation (After Registration)**
**User Action**: Student receives email from parent with linking code
**System Response**: 
- Email contains:
  - Parent's name
  - Linking code (6 digits)
  - Instructions: "Your parent wants to link to your account. Share this code with them: [CODE]"
  - Link to student dashboard

**Email Template**: Parent invitation email
**Status**: ⏳ To be implemented

**Note**: Student doesn't need to do anything with the code - parent enters it on their side

---

### **Step 2.2: Parent Invitation (Before Registration)**
**User Action**: Parent sends invitation to student email that doesn't exist yet
**System Response**: 
- Parent receives message: "Student not found. Please ask the student to register first."
- Student can register using the same email address
- After registration, parent can resend invitation

**UI**: Error handling in parent invitation flow
**Status**: ⏳ To be implemented

---

## Technical Notes

### Registration Fields
**Required Fields**:
- Email (must be unique, verified)
- Password (min 8 characters)
- First Name
- Last Name
- Grade

**Optional Fields**:
- School (can be selected from existing schools or entered as new)
- Board (can be selected from existing boards)

### Email Verification
- Required before account is fully active
- Verification link expires after 24 hours
- Student can request new verification email if needed

### Profile Creation
- Profile created with role "student"
- Grade stored in profile
- School and board stored if provided
- Profile status: "active" (default)

### Integration with Parent Linking
- After student registers, parent can send invitation
- Student email must match invitation email
- Code is sent to student's verified email
- Parent enters code to complete linking

---

## Status Legend
- ✅ Implemented
- ⏳ To be implemented
- ⚠️ Partially implemented


