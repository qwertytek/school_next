import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { UserRole } from '@prisma/client';
import ProtectedRoute, { withAuth, useAuth } from '../ProtectedRoute';

// Mock next-auth
jest.mock('next-auth/react');
const mockUseSession = useSession as jest.MockedFunction<typeof useSession>;

// Mock next/navigation
jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
}));
const mockUseRouter = useRouter as jest.MockedFunction<typeof useRouter>;

// Mock router
const mockPush = jest.fn();
const mockRouter = {
  push: mockPush,
  back: jest.fn(),
  forward: jest.fn(),
  refresh: jest.fn(),
  replace: jest.fn(),
  prefetch: jest.fn(),
};

describe('ProtectedRoute', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseRouter.mockReturnValue(mockRouter as any);
  });

  it('should show loading state when session is loading', () => {
    mockUseSession.mockReturnValue({
      data: null,
      status: 'loading',
    } as any);

    render(
      <ProtectedRoute>
        <div>Protected content</div>
      </ProtectedRoute>
    );

    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(screen.getByLabelText('Loading')).toBeInTheDocument();
  });

  it('should redirect to login when not authenticated', async () => {
    mockUseSession.mockReturnValue({
      data: null,
      status: 'unauthenticated',
    } as any);

    render(
      <ProtectedRoute>
        <div>Protected content</div>
      </ProtectedRoute>
    );

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith('/login');
    });
  });

  it('should redirect to custom path when not authenticated', async () => {
    mockUseSession.mockReturnValue({
      data: null,
      status: 'unauthenticated',
    } as any);

    render(
      <ProtectedRoute redirectTo="/custom-login">
        <div>Protected content</div>
      </ProtectedRoute>
    );

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith('/custom-login');
    });
  });

  it('should show content when authenticated and no role restrictions', () => {
    mockUseSession.mockReturnValue({
      data: {
        user: {
          id: 'user-123',
          email: 'test@example.com',
          role: UserRole.STUDENT,
        },
      },
      status: 'authenticated',
    } as any);

    render(
      <ProtectedRoute>
        <div>Protected content</div>
      </ProtectedRoute>
    );

    expect(screen.getByText('Protected content')).toBeInTheDocument();
  });

  it('should show content when user has required role', () => {
    mockUseSession.mockReturnValue({
      data: {
        user: {
          id: 'user-123',
          email: 'test@example.com',
          role: UserRole.ADMIN,
        },
      },
      status: 'authenticated',
    } as any);

    render(
      <ProtectedRoute requiredRole={UserRole.ADMIN}>
        <div>Admin content</div>
      </ProtectedRoute>
    );

    expect(screen.getByText('Admin content')).toBeInTheDocument();
  });

  it('should redirect to unauthorized when user lacks required role', async () => {
    mockUseSession.mockReturnValue({
      data: {
        user: {
          id: 'user-123',
          email: 'test@example.com',
          role: UserRole.STUDENT,
        },
      },
      status: 'authenticated',
    } as any);

    render(
      <ProtectedRoute requiredRole={UserRole.ADMIN}>
        <div>Admin content</div>
      </ProtectedRoute>
    );

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith('/unauthorized');
    });
  });

  it('should show content when user has one of allowed roles', () => {
    mockUseSession.mockReturnValue({
      data: {
        user: {
          id: 'user-123',
          email: 'test@example.com',
          role: UserRole.TEACHER,
        },
      },
      status: 'authenticated',
    } as any);

    render(
      <ProtectedRoute allowedRoles={[UserRole.TEACHER, UserRole.ADMIN]}>
        <div>Teacher/Admin content</div>
      </ProtectedRoute>
    );

    expect(screen.getByText('Teacher/Admin content')).toBeInTheDocument();
  });

  it('should redirect when user does not have any allowed roles', async () => {
    mockUseSession.mockReturnValue({
      data: {
        user: {
          id: 'user-123',
          email: 'test@example.com',
          role: UserRole.STUDENT,
        },
      },
      status: 'authenticated',
    } as any);

    render(
      <ProtectedRoute allowedRoles={[UserRole.TEACHER, UserRole.ADMIN]}>
        <div>Teacher/Admin content</div>
      </ProtectedRoute>
    );

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith('/unauthorized');
    });
  });

  it('should show custom fallback during loading', () => {
    mockUseSession.mockReturnValue({
      data: null,
      status: 'loading',
    } as any);

    render(
      <ProtectedRoute fallback={<div>Custom loading...</div>}>
        <div>Protected content</div>
      </ProtectedRoute>
    );

    expect(screen.getByText('Custom loading...')).toBeInTheDocument();
  });
});

describe('withAuth HOC', () => {
  const TestComponent = ({ message }: { message: string }) => (
    <div>{message}</div>
  );

  beforeEach(() => {
    jest.clearAllMocks();
    mockUseRouter.mockReturnValue(mockRouter as any);
  });

  it('should wrap component with ProtectedRoute', () => {
    mockUseSession.mockReturnValue({
      data: {
        user: {
          id: 'user-123',
          email: 'test@example.com',
          role: UserRole.STUDENT,
        },
      },
      status: 'authenticated',
    } as any);

    const ProtectedComponent = withAuth(TestComponent);

    render(<ProtectedComponent message="Hello World" />);

    expect(screen.getByText('Hello World')).toBeInTheDocument();
  });

  it('should apply role restrictions from options', async () => {
    mockUseSession.mockReturnValue({
      data: {
        user: {
          id: 'user-123',
          email: 'test@example.com',
          role: UserRole.STUDENT,
        },
      },
      status: 'authenticated',
    } as any);

    const ProtectedComponent = withAuth(TestComponent, {
      requiredRole: UserRole.ADMIN,
    });

    render(<ProtectedComponent message="Admin only" />);

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith('/unauthorized');
    });
  });
});

describe('useAuth hook', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should return authentication state and utilities', () => {
    const mockSession = {
      user: {
        id: 'user-123',
        email: 'test@example.com',
        role: UserRole.TEACHER,
      },
    };

    mockUseSession.mockReturnValue({
      data: mockSession,
      status: 'authenticated',
    } as any);

    const TestComponent = () => {
      const auth = useAuth();
      return (
        <div>
          <div data-testid="is-authenticated">{auth.isAuthenticated.toString()}</div>
          <div data-testid="is-loading">{auth.isLoading.toString()}</div>
          <div data-testid="is-teacher">{auth.isTeacher().toString()}</div>
          <div data-testid="is-admin">{auth.isAdmin().toString()}</div>
          <div data-testid="is-student">{auth.isStudent().toString()}</div>
          <div data-testid="can-manage-courses">{auth.hasAnyRole([UserRole.TEACHER, UserRole.ADMIN]).toString()}</div>
        </div>
      );
    };

    render(<TestComponent />);

    expect(screen.getByTestId('is-authenticated')).toHaveTextContent('true');
    expect(screen.getByTestId('is-loading')).toHaveTextContent('false');
    expect(screen.getByTestId('is-teacher')).toHaveTextContent('true');
    expect(screen.getByTestId('is-admin')).toHaveTextContent('false');
    expect(screen.getByTestId('is-student')).toHaveTextContent('false');
    expect(screen.getByTestId('can-manage-courses')).toHaveTextContent('true');
  });

  it('should handle unauthenticated state', () => {
    mockUseSession.mockReturnValue({
      data: null,
      status: 'unauthenticated',
    } as any);

    const TestComponent = () => {
      const auth = useAuth();
      return (
        <div>
          <div data-testid="is-authenticated">{auth.isAuthenticated.toString()}</div>
          <div data-testid="user-exists">{(!!auth.user).toString()}</div>
        </div>
      );
    };

    render(<TestComponent />);

    expect(screen.getByTestId('is-authenticated')).toHaveTextContent('false');
    expect(screen.getByTestId('user-exists')).toHaveTextContent('false');
  });

  it('should handle loading state', () => {
    mockUseSession.mockReturnValue({
      data: null,
      status: 'loading',
    } as any);

    const TestComponent = () => {
      const auth = useAuth();
      return (
        <div>
          <div data-testid="is-loading">{auth.isLoading.toString()}</div>
          <div data-testid="is-authenticated">{auth.isAuthenticated.toString()}</div>
        </div>
      );
    };

    render(<TestComponent />);

    expect(screen.getByTestId('is-loading')).toHaveTextContent('true');
    expect(screen.getByTestId('is-authenticated')).toHaveTextContent('false');
  });
});