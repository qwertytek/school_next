import ProtectedAdminRoute from "./ProtectedAdminRoute";
import { ReactNode } from "react";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <ProtectedAdminRoute>
      <div className="min-h-screen bg-gray-50">
        <nav className="bg-white shadow mb-8 p-4 flex justify-between items-center">
          <span className="font-bold text-xl">Admin Dashboard</span>
          {/* Add admin navigation links here */}
        </nav>
        <main className="container mx-auto px-4">{children}</main>
      </div>
    </ProtectedAdminRoute>
  );
}
