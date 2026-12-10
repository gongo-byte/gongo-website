import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable } from '../../components/tables/DataTable';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { Input, Select } from '../../components/common/Input';
import { formatDate } from '../../utils/formatters';
import { Plus, Shield, CheckCircle2 } from 'lucide-react';
import { systemService } from '../../services/system.service';

export function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    role: 'admin',
    password: '',
  });

  useEffect(() => {
    let isMounted = true;
    systemService.getUsers()
      .then((data) => {
        if (isMounted) {
          setUsers(Array.isArray(data) ? data : []);
        }
      })
      .catch(() => {
        if (isMounted) setUsers([]);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });
    return () => { isMounted = false; };
  }, []);

  const handleCreateUser = async (e) => {
    e.preventDefault();
    const createdPayload = {
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      password: newUser.password,
    };

    const res = await systemService.createUser(createdPayload);
    const createdUser = res.user || res.data || res;
    const created = {
      id: createdUser.id || `adm-${Date.now()}`,
      name: createdUser.name || newUser.name,
      email: createdUser.email || newUser.email,
      role: createdUser.role || newUser.role,
      status: createdUser.status || 'active',
      lastLoginAt: null,
      createdAt: createdUser.createdAt || new Date().toISOString(),
    };

    setUsers([...users, created]);
    setIsModalOpen(false);
    setNewUser({ name: '', email: '', role: 'admin', password: '' });
  };

  const columns = [
    {
      header: 'Admin Name',
      accessor: 'name',
      cell: ({ row }) => (
        <div>
          <p className="font-semibold text-gray-900 dark:text-gray-100">{row.name}</p>
          <p className="text-xs text-gray-500">{row.email}</p>
          <span className="font-mono text-[10px] text-gray-400">{row.id}</span>
        </div>
      ),
    },
    {
      header: 'Role & Scope',
      accessor: 'role',
      cell: ({ value }) => (
        <span className="text-xs font-bold font-mono px-2.5 py-1 rounded bg-brand-500/10 text-brand-500 border border-brand-500/20">
          {value}
        </span>
      ),
    },
    {
      header: 'Last Login',
      accessor: 'lastLoginAt',
      cell: ({ value }) => (value ? formatDate(value, 'dd MMM yyyy, hh:mm a') : 'Never'),
    },
    {
      header: 'Created Date',
      accessor: 'createdAt',
      cell: ({ value }) => formatDate(value, 'dd MMM yyyy'),
    },
    {
      header: 'Account Status',
      accessor: 'status',
      cell: ({ value }) => <Badge status={value} />,
    },
  ];

  return (
    <div>
      <PageHeader
        title="Admin User Management & RBAC"
        description="Role-based access control for operations, financial settlement, vehicle verification, and super-admin privileges."
        actions={
          <Button size="sm" onClick={() => setIsModalOpen(true)} icon={Plus}>
            Create Admin Account
          </Button>
        }
      />

      <DataTable
        columns={columns}
        data={users}
        total={users.length}
        page={1}
        limit={10}
        loading={loading}
        searchPlaceholder="Search administrator by name or email..."
      />

      {/* Create Admin Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Provision New Admin Account"
      >
        <form onSubmit={handleCreateUser} className="space-y-4">
          <Input
            label="Full Name"
            placeholder="e.g. Ananya Sharma"
            value={newUser.name}
            onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
            required
          />

          <Input
            label="Official Work Email"
            type="email"
            placeholder="ananya.sharma@gongo.com"
            value={newUser.email}
            onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
            required
          />

          <Select
            label="Role & Privilege Level"
            value={newUser.role}
            onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
            options={[
              { value: 'admin', label: 'Admin (Full Administrative Access)' },
              { value: 'super_admin', label: 'Super Admin (Unrestricted System Access)' },
              { value: 'support_executive', label: 'Support Executive (Support & Customer Care)' },
            ]}
          />

          <Input
            label="Initial Temporary Password"
            type="password"
            placeholder="••••••••••••"
            value={newUser.password}
            onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
            required
          />

          <div className="flex justify-end gap-3 pt-3 border-t border-gray-200 dark:border-dark-border">
            <Button variant="ghost" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" icon={CheckCircle2}>
              Create Administrator
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
