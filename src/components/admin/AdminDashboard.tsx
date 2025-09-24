import { useEffect, useState } from "react";
import UserManagement from "./UserManagement";


interface Stats {
  userCount: number;
  courseCount: number;
  subscriptionCount: number;
  recentActivity?: Array<{ id: string; type: string; message: string; createdAt: string }>;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchStats() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/admin/stats");
        if (!res.ok) throw new Error("Failed to fetch statistics");
        const data = await res.json();
        setStats(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchStats();
  }, []);

  if (loading) return <div>Loading dashboard...</div>;
  if (error) return <div className="text-red-500">{error}</div>;
  if (!stats) return null;

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white shadow-lg p-6 hidden md:block">
        <nav className="flex flex-col gap-4">
          <span className="font-bold text-lg mb-2">Admin Menu</span>
          <a href="#stats" className="hover:text-blue-600">Dashboard Stats</a>
          <a href="#users" className="hover:text-blue-600">User Management</a>
          <a href="#activity" className="hover:text-blue-600">Recent Activity</a>
        </nav>
      </aside>
      {/* Main Content */}
      <main className="flex-1 p-8">
        {/* Header */}
        <header className="mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <span className="text-gray-500">Welcome, Admin</span>
        </header>

        {/* Stats Section */}
        <section id="stats" className="mb-10">
          <h2 className="text-xl font-semibold mb-4">Dashboard Stats</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded shadow p-6 text-center">
              <div className="text-4xl font-bold mb-2">{stats.userCount}</div>
              <div className="text-gray-600">Users</div>
            </div>
            <div className="bg-white rounded shadow p-6 text-center">
              <div className="text-4xl font-bold mb-2">{stats.courseCount}</div>
              <div className="text-gray-600">Courses</div>
            </div>
            <div className="bg-white rounded shadow p-6 text-center">
              <div className="text-4xl font-bold mb-2">{stats.subscriptionCount}</div>
              <div className="text-gray-600">Subscriptions</div>
            </div>
          </div>
        </section>

        {/* User Management Section */}
        <section id="users" className="mb-10">
          <h2 className="text-xl font-semibold mb-4">User Management</h2>
          <UserManagement />
        </section>

        {/* Recent Activity Section */}
        <section id="activity">
          <h2 className="text-xl font-semibold mb-4">Recent Activity</h2>
          {stats.recentActivity && stats.recentActivity.length > 0 ? (
            <ul className="bg-white rounded shadow p-6 divide-y">
              {stats.recentActivity.map((activity) => (
                <li key={activity.id} className="py-2 flex justify-between items-center">
                  <span>{activity.message}</span>
                  <span className="text-xs text-gray-400">{new Date(activity.createdAt).toLocaleString()}</span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="text-gray-500">No recent activity.</div>
          )}
        </section>
      </main>
    </div>
  );
}
