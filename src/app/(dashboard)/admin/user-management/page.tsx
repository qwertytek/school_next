import AdminLayout from "@/components/admin/AdminLayout";
import UserManagement from "@/components/admin/UserManagement";

export default function UserManagementPage() {
  return (
    <AdminLayout>
      <h1 className="text-2xl font-bold mb-6">User Management</h1>
      <UserManagement />
    </AdminLayout>
  );
}
