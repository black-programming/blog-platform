import { useCallback, useEffect, useState } from 'react';
import { ShieldAlert, UserCheck, UserX } from 'lucide-react';
import {
  Avatar,
  Badge,
  Button,
  ConfirmDialog,
  ErrorMessage,
  LoadingSpinner,
  Pagination,
  SearchBar,
  Select,
} from '@/components/common';
import { adminService } from '@/services/adminService';
import { useAuth } from '@/hooks/useAuth';
import { formatDate } from '@/utils/format';

export function ManageUsersPage() {
  const { user: currentAdmin } = useAuth();
  const [users, setUsers] = useState([]);
  const [meta, setMeta] = useState({ page: 1, total: 0, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmAction, setConfirmAction] = useState(null);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminService.listUsers({
        page,
        limit: 12,
        ...(search.trim() ? { search: search.trim() } : {}),
        ...(role ? { role } : {}),
        ...(status ? { status } : {}),
      });
      setUsers(res.data?.users || []);
      setMeta(res.data?.meta || { page: 1, total: 0, totalPages: 1 });
    } catch (err) {
      setError(err.message || 'Unable to load users.');
    } finally {
      setLoading(false);
    }
  }, [page, search, role, status]);

  useEffect(() => {
    const t = setTimeout(loadUsers, 200);
    return () => clearTimeout(t);
  }, [loadUsers]);

  const executeAction = async () => {
    if (!confirmAction) return;
    try {
      if (confirmAction.type === 'status') {
        await adminService.updateUserStatus(confirmAction.user.id, confirmAction.value);
      } else {
        await adminService.updateUserRole(confirmAction.user.id, confirmAction.value);
      }
      await loadUsers();
    } catch (err) {
      setError(err.message || 'Action failed.');
    } finally {
      setConfirmAction(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-content">User Management ({meta.total})</h2>
        <p className="mt-1 text-sm text-content-secondary">
          Manage registered accounts, roles, and suspension states. All changes are audit-logged.
        </p>
      </div>

      <div className="editorial-card p-4 grid gap-3 md:grid-cols-12">
        <div className="md:col-span-6">
          <SearchBar
            size="sm"
            value={search}
            onChange={(val) => {
              setSearch(val);
              setPage(1);
            }}
            placeholder="Search name, username, or email..."
          />
        </div>
        <div className="md:col-span-3">
          <Select
            value={role}
            onChange={(e) => {
              setRole(e.target.value);
              setPage(1);
            }}
            options={[
              { value: '', label: 'All roles' },
              { value: 'USER', label: 'USER' },
              { value: 'ADMIN', label: 'ADMIN' },
            ]}
          />
        </div>
        <div className="md:col-span-3">
          <Select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            options={[
              { value: '', label: 'All statuses' },
              { value: 'active', label: 'Active' },
              { value: 'suspended', label: 'Suspended' },
            ]}
          />
        </div>
      </div>

      {error && <ErrorMessage message={error} />}

      {loading ? (
        <LoadingSpinner label="Loading users..." />
      ) : (
        <div className="editorial-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-surface-muted/60 text-xs uppercase tracking-wider text-content-muted">
                <tr>
                  <th className="px-5 py-3 font-semibold">User</th>
                  <th className="px-5 py-3 font-semibold">Role</th>
                  <th className="px-5 py-3 font-semibold">Posts</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Joined</th>
                  <th className="px-5 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-color)]">
                {users.map((u) => {
                  const isSelf = u.id === currentAdmin?.id;
                  return (
                    <tr key={u.id} className="hover:bg-surface-muted/40 transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <Avatar src={u.avatar} name={u.name} size="sm" />
                          <div>
                            <p className="font-semibold text-content">{u.name}</p>
                            <p className="text-xs text-content-muted">
                              @{u.username} · {u.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge tone={u.role === 'ADMIN' ? 'secondary' : 'neutral'}>{u.role}</Badge>
                      </td>
                      <td className="px-5 py-3.5 text-content-secondary">{u.publishedPostsCount}</td>
                      <td className="px-5 py-3.5">
                        <Badge tone={u.isActive ? 'success' : 'danger'}>
                          {u.isActive ? 'Active' : 'Suspended'}
                        </Badge>
                      </td>
                      <td className="px-5 py-3.5 text-content-muted">{formatDate(u.createdAt)}</td>
                      <td className="px-5 py-3.5">
                        <div className="flex justify-end gap-1.5">
                          {!isSelf && (
                            <>
                              <Button
                                variant="ghost"
                                size="sm"
                                title={u.role === 'ADMIN' ? 'Demote to USER' : 'Promote to ADMIN'}
                                onClick={() =>
                                  setConfirmAction({
                                    type: 'role',
                                    user: u,
                                    value: u.role === 'ADMIN' ? 'USER' : 'ADMIN',
                                    title: u.role === 'ADMIN' ? 'Demote admin?' : 'Promote to admin?',
                                    message: `Change ${u.name}'s role to ${u.role === 'ADMIN' ? 'USER' : 'ADMIN'}?`,
                                  })
                                }
                              >
                                <ShieldAlert className="h-3.5 w-3.5" />
                                {u.role === 'ADMIN' ? 'Demote' : 'Make Admin'}
                              </Button>
                              <Button
                                variant={u.isActive ? 'outline' : 'secondary'}
                                size="sm"
                                onClick={() =>
                                  setConfirmAction({
                                    type: 'status',
                                    user: u,
                                    value: !u.isActive,
                                    title: u.isActive ? 'Suspend user?' : 'Activate user?',
                                    message: u.isActive
                                      ? `Suspend ${u.name} and revoke all their active sessions?`
                                      : `Reactivate ${u.name}'s account?`,
                                    danger: u.isActive,
                                  })
                                }
                              >
                                {u.isActive ? (
                                  <>
                                    <UserX className="h-3.5 w-3.5" />
                                    Suspend
                                  </>
                                ) : (
                                  <>
                                    <UserCheck className="h-3.5 w-3.5" />
                                    Activate
                                  </>
                                )}
                              </Button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Pagination currentPage={meta.page} totalPages={meta.totalPages} onPageChange={setPage} />

      <ConfirmDialog
        open={Boolean(confirmAction)}
        onClose={() => setConfirmAction(null)}
        onConfirm={executeAction}
        title={confirmAction?.title}
        message={confirmAction?.message}
        danger={Boolean(confirmAction?.danger)}
        confirmLabel="Confirm"
      />
    </div>
  );
}
