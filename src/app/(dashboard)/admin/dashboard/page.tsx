import AdminLayout from "@/components/admin/AdminLayout";
import AdminDashboard from "@/components/admin/AdminDashboard";

export default function DashboardPage() {
  return (
    <AdminLayout>
      <h1 className="text-2xl font-bold mb-6">Platform Statistics</h1>
      <AdminDashboard />
    </AdminLayout>
  );
}
