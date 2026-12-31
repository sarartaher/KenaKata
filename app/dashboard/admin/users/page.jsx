"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { authFetch, formatDate } from "@/lib/api";

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [roleFilter, setRoleFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  async function loadUsers() {
    setLoading(true);
    try {
      const qs = roleFilter === "all" ? "" : `?role=${roleFilter}`;
      const res = await authFetch(`/api/admin/users${qs}`);
      if (res.ok) setUsers(await res.json());
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadUsers();
  }, [roleFilter]);

  async function toggleVerify(user) {
    const res = await authFetch(`/api/admin/users/${user._id}/verify`, {
      method: "PATCH",
      body: JSON.stringify({ isVerified: !user.isVerified }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.message || "Could not update operator");
      return;
    }
    toast.success(user.isVerified ? "Operator unverified" : "Operator verified");
    loadUsers();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-foreground">Manage Users</h1>
        <div className="flex gap-2">
          {["all", "user", "operator", "admin"].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRoleFilter(r)}
              className={`h-9 rounded-lg px-3 text-xs font-semibold capitalize ${
                roleFilter === r
                  ? "bg-primary text-primary-foreground"
                  : "border border-input bg-card text-muted-foreground"
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading users...</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="border-b border-border bg-muted/50 text-xs text-muted-foreground">
              <tr>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">District</th>
                <th className="px-4 py-3">Joined</th>
                <th className="px-4 py-3">Verification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {users.map((u) => (
                <tr key={u._id}>
                  <td className="px-4 py-3">
                    <p className="font-medium text-foreground">{u.name}</p>
                    <p className="text-xs text-muted-foreground">{u.email}</p>
                    {u.farmName && <p className="text-xs text-primary">{u.farmName}</p>}
                  </td>
                  <td className="px-4 py-3 capitalize">{u.role || "user"}</td>
                  <td className="px-4 py-3 text-muted-foreground">{u.district || "—"}</td>
                  <td className="px-4 py-3 text-muted-foreground">{formatDate(u.createdAt)}</td>
                  <td className="px-4 py-3">
                    {u.role === "operator" ? (
                      <div className="flex items-center gap-3">
                        <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${u.isVerified ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300" : "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300"}`}>
                          {u.isVerified ? "Verified" : "Pending"}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleVerify(u)}
                          className="text-xs font-semibold text-primary underline"
                        >
                          {u.isVerified ? "Unverify" : "Verify"}
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs text-muted-foreground">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
