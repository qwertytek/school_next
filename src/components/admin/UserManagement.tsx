'use client'
import { useEffect, useState } from "react";
import { UserRole } from "@prisma/client";

interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

interface EditState {
  id: string;
  name: string;
  email: string;
}

import { useSession } from "next-auth/react";

export default function UserManagement() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [roleLoading, setRoleLoading] = useState<string | null>(null);
  const [roleError, setRoleError] = useState<string | null>(null);
  const [editState, setEditState] = useState<EditState | null>(null);
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);
  const [deleteLoading, setDeleteLoading] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const { data: session } = useSession();

  useEffect(() => {
    async function fetchUsers() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/admin/users");
        if (!res.ok) throw new Error("Failed to fetch users");
  const data = await res.json();
  setUsers(data.users || []);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchUsers();
  }, []);

  async function handleRoleChange(userId: string, newRole: UserRole) {
    setRoleLoading(userId);
    setRoleError(null);
    try {
      const res = await fetch(`/api/admin/users/${userId}/role`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: newRole }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to update role");
      }
      setUsers((prev) =>
        prev.map((user) =>
          user.id === userId ? { ...user, role: newRole } : user
        )
      );
    } catch (err: any) {
      setRoleError(err.message);
    } finally {
      setRoleLoading(null);
    }
  }

  function startEdit(user: User) {
    setEditState({ id: user.id, name: user.name, email: user.email });
    setEditError(null);
  }

  function cancelEdit() {
    setEditState(null);
    setEditError(null);
  }

  async function handleEditSave() {
    if (!editState) return;
    setEditLoading(true);
    setEditError(null);
    try {
      const res = await fetch(`/api/admin/users/${editState.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: editState.name, email: editState.email }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to update user");
      }
      setUsers((prev) =>
        prev.map((user) =>
          user.id === editState.id
            ? { ...user, name: editState.name, email: editState.email }
            : user
        )
      );
      setEditState(null);
    } catch (err: any) {
      setEditError(err.message);
    } finally {
      setEditLoading(false);
    }
  }

  async function handleDelete(userId: string) {
    setDeleteLoading(userId);
    setDeleteError(null);
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to delete user");
      }
      setUsers((prev) => prev.filter((user) => user.id !== userId));
    } catch (err: any) {
      setDeleteError(err.message);
    } finally {
      setDeleteLoading(null);
    }
  }

  if (loading) return <div>Loading users...</div>;
  if (error) return <div className="text-red-500">{error}</div>;

  return (
    <table className="min-w-full bg-white border rounded shadow">
      <thead>
        <tr>
          <th className="py-2 px-4 border-b">Name</th>
          <th className="py-2 px-4 border-b">Email</th>
          <th className="py-2 px-4 border-b">Role</th>
          <th className="py-2 px-4 border-b">Actions</th>
        </tr>
      </thead>
      <tbody>
        {users.map((user) => {
          const isSelf = session?.user?.id === user.id;
          return (
            <tr key={user.id}>
              <td className="py-2 px-4 border-b">
                {editState && editState.id === user.id ? (
                  <input
                    type="text"
                    value={editState.name}
                    onChange={(e) => setEditState({ ...editState, name: e.target.value })}
                    className="border rounded px-2 py-1 w-full"
                    disabled={editLoading}
                  />
                ) : (
                  user.name
                )}
              </td>
              <td className="py-2 px-4 border-b">
                {editState && editState.id === user.id ? (
                  <input
                    type="email"
                    value={editState.email}
                    onChange={(e) => setEditState({ ...editState, email: e.target.value })}
                    className="border rounded px-2 py-1 w-full"
                    disabled={editLoading}
                  />
                ) : (
                  user.email
                )}
              </td>
              <td className="py-2 px-4 border-b">
                <select
                  value={user.role}
                  onChange={(e) => handleRoleChange(user.id, e.target.value as UserRole)}
                  className="border rounded px-2 py-1"
                  disabled={roleLoading === user.id || !!editState || isSelf}
                >
                  <option value="STUDENT">STUDENT</option>
                  <option value="TEACHER">TEACHER</option>
                  <option value="ADMIN">ADMIN</option>
                </select>
                {roleLoading === user.id && (
                  <span className="text-xs text-gray-500">Updating...</span>
                )}
                {roleError && roleLoading === null && (
                  <span className="text-xs text-red-500">{roleError}</span>
                )}
              </td>
              <td className="py-2 px-4 border-b">
                <div className="flex gap-2">
                  {editState && editState.id === user.id ? (
                    <>
                      <button
                        className="bg-green-500 text-white px-2 py-1 rounded"
                        onClick={handleEditSave}
                        disabled={editLoading}
                      >
                        Save
                      </button>
                      <button
                        className="bg-gray-300 text-gray-700 px-2 py-1 rounded"
                        onClick={cancelEdit}
                        disabled={editLoading}
                      >
                        Cancel
                      </button>
                      {editError && (
                        <span className="text-xs text-red-500 ml-2">{editError}</span>
                      )}
                    </>
                  ) : (
                    <>
                      <button
                        className={
                          `px-2 py-1 rounded ` +
                          (editLoading || deleteLoading === user.id || isSelf
                            ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                            : "bg-blue-500 text-white")
                        }
                        onClick={() => startEdit(user)}
                        disabled={editLoading || deleteLoading === user.id || isSelf}
                      >
                        Edit
                      </button>
                      <button
                        className={
                          `px-2 py-1 rounded ` +
                          (deleteLoading === user.id || isSelf
                            ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                            : "bg-red-500 text-white")
                        }
                        onClick={() => handleDelete(user.id)}
                        disabled={deleteLoading === user.id || isSelf}
                      >
                        Delete
                      </button>
                      {deleteLoading === user.id && (
                        <span className="text-xs text-gray-500 ml-2">Deleting...</span>
                      )}
                      {deleteError && deleteLoading === null && (
                        <span className="text-xs text-red-500 ml-2">{deleteError}</span>
                      )}
                    </>
                  )}
                </div>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
