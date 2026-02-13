"use client";

import { AuthProvider, useAuth } from "@/components/AuthContext";
import { LoginPage } from "@/components/LoginPage";
import { BookmarkManager } from "@/components/BookmarkManager";
import { Loader } from "lucide-react";

function PageContent() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Loader className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return user ? <BookmarkManager /> : <LoginPage />;
}

export default function Page() {
  return (
    <AuthProvider>
      <PageContent />
    </AuthProvider>
  );
}
