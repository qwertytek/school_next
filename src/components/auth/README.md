# Authentication Components

This directory contains the authentication components for the Student Platform.

## Components

### AuthProvider
Wraps the application with NextAuth.js SessionProvider for authentication state management.

```tsx
import AuthProvider from '@/components/auth/AuthProvider';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
```

### LoginForm
A form component for user authentication with email/password credentials.

```tsx
import LoginForm from '@/components/auth/LoginForm';

export default function LoginPage() {
  return (
    <div>
      <h1>Sign In</h1>
      <LoginForm 
        onSuccess={() => console.log('Login successful')}
        redirectTo="/dashboard"
      />
    </div>
  );
}
```

### RegisterForm
A form component for user registration with validation.

```tsx
import RegisterForm from '@/components/auth/RegisterForm';

export default function RegisterPage() {
  return (
    <div>
      <h1>Create Account</h1>
      <RegisterForm 
        onSuccess={() => console.log('Registration successful')}
        redirectTo="/courses"
      />
    </div>
  );
}
```

### ProtectedRoute
A component and HOC for protecting routes based on authentication and role-based access control.

```tsx
import ProtectedRoute, { withAuth } from '@/components/auth/ProtectedRoute';
import { UserRole } from '@prisma/client';

// Component usage
export default function AdminPage() {
  return (
    <ProtectedRoute requiredRole={UserRole.ADMIN}>
      <div>Admin only content</div>
    </ProtectedRoute>
  );
}

// HOC usage
const ProtectedAdminComponent = withAuth(AdminComponent, {
  requiredRole: UserRole.ADMIN,
  redirectTo: '/unauthorized'
});

// Multiple roles
export default function TeacherOrAdminPage() {
  return (
    <ProtectedRoute allowedRoles={[UserRole.TEACHER, UserRole.ADMIN]}>
      <div>Teacher or Admin content</div>
    </ProtectedRoute>
  );
}
```

### useAuth Hook
A custom hook for accessing authentication state and role checking utilities.

```tsx
import { useAuth } from '@/components/auth/ProtectedRoute';

export default function UserProfile() {
  const { 
    session, 
    isAuthenticated, 
    isAdmin, 
    isTeacher, 
    isStudent,
    hasRole,
    hasAnyRole 
  } = useAuth();

  if (!isAuthenticated) {
    return <div>Please log in</div>;
  }

  return (
    <div>
      <h1>Welcome, {session?.user?.name}</h1>
      <p>Role: {session?.user?.role}</p>
      
      {isAdmin() && <AdminPanel />}
      {isTeacher() && <TeacherDashboard />}
      {isStudent() && <StudentDashboard />}
      
      {hasAnyRole([UserRole.TEACHER, UserRole.ADMIN]) && (
        <ManagementTools />
      )}
    </div>
  );
}
```

## Features

- **Form Validation**: Both LoginForm and RegisterForm include client-side validation
- **Error Handling**: Proper error states and user feedback
- **Loading States**: Loading indicators during authentication
- **Role-Based Access**: Fine-grained permission control
- **OAuth Support**: Integration with Google and GitHub via OAuthButtons
- **TypeScript**: Full type safety with NextAuth.js integration
- **Responsive Design**: Mobile-friendly forms and components

## Requirements Satisfied

This implementation satisfies the following requirements:

- **1.1**: Multiple authentication methods (credentials, OAuth)
- **1.5**: Proper error handling for invalid credentials
- **2.3**: Role-based access control verification
- **2.4**: Authorization error handling for insufficient permissions