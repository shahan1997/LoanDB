"use client";

import type React from "react";

import { useEffect } from "react";
import { useAuthStore } from "@/lib/auth-store";
import { LoginForm } from "./login-form";

interface AuthWrapperProps {
  children: React.ReactNode;
  requireAuth?: boolean;
  requiredRole?: string[];
  requiredPermission?: string[];
}

export function AuthWrapper({
  children,
  requireAuth = true,
  requiredRole = [],
  requiredPermission = [],
}: AuthWrapperProps) {
  const { isAuthenticated, user, isLoading, setLoading } = useAuthStore();

  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => {
      setLoading(false);
    }, 500);

    return () => clearTimeout(timer);
  }, [setLoading]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!requireAuth) {
    return <>{children}</>;
  }

  if (!isAuthenticated || !user) {
    return <LoginForm />;
  }

  if (requiredRole.length > 0 && !requiredRole.includes(user.role)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <div className="text-center space-y-4">
          <h1 className="text-2xl font-bold text-destructive">Access Denied</h1>
          <p className="text-muted-foreground">
            You don't have the required role to access this page.
          </p>
          <p className="text-sm text-muted-foreground">
            Required: {requiredRole.join(", ")} | Your role: {user.role}
          </p>
        </div>
      </div>
    );
  }

  if (requiredPermission.length > 0) {
    const hasRequiredPermission = requiredPermission.some((permission) =>
      user.permissions.includes(permission)
    );

    if (!hasRequiredPermission) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background p-4">
          <div className="text-center space-y-4">
            <h1 className="text-2xl font-bold text-destructive">
              Access Denied
            </h1>
            <p className="text-muted-foreground">
              You don't have the required permissions to access this page.
            </p>
            <p className="text-sm text-muted-foreground">
              Required: {requiredPermission.join(", ")}
            </p>
          </div>
        </div>
      );
    }
  }

  return <>{children}</>;
}
