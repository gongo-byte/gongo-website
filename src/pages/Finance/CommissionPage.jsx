import React, { useState, useEffect, useMemo } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable } from '../../components/tables/DataTable';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { Input, Select } from '../../components/common/Input';
import {
  Plus,
  Percent,
  CheckCircle2,
  Sliders,
  Building2,
  Car,
  Layers,
  Edit2,
  Trash2,
  ToggleLeft,
  ToggleRight,
  ShieldCheck,
  AlertCircle,
  HelpCircle,
  RefreshCw,
} from 'lucide-react';
import { formatDate } from '../../utils/formatters';
import { financeService } from '../../services/finance.service';

export function CommissionPage() {
  const [rules, setRules] = useState([]);
  const [targets, setTargets] = useState({ categories: [], partners: [], vehicles: [] });
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null); // { type: 'success' | 'error', message: string }

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [scopeFilter, setScopeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  // Create Modal State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newRule, setNewRule] = useState({
    name: '',
    ruleScope: 'category',
    commissionType: 'percentage',
    commissionValue: 15,
    priority: 15,
    targetId: '',
    isActive: true,
  });

  // Edit Modal State
  const [editingRule, setEditingRule] = useState(null);

  // Delete Confirm Dialog State
  const [ruleToDelete, setRuleToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Load rules and targets
  const loadData = async () => {
    setLoading(true);
    setFeedback(null);
    try {
      const [rulesData, targetsData] = await Promise.all([
        financeService.getCommissionRules(),
        financeService.getCommissionTargets(),
      ]);
      setRules(Array.isArray(rulesData) ? rulesData : []);
      if (targetsData) {
        setTargets({
          categories: Array.isArray(targetsData.categories) ? targetsData.categories : [],
          partners: Array.isArray(targetsData.partners) ? targetsData.partners : [],
          vehicles: Array.isArray(targetsData.vehicles) ? targetsData.vehicles : [],
        });
      }
    } catch (err) {
      console.error('Failed to load commission rules:', err);
      setFeedback({ type: 'error', message: 'Failed to load commission rules from database' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Quick feedback auto-clear
  useEffect(() => {
    if (feedback) {
      const timer = setTimeout(() => setFeedback(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [feedback]);

  // Handle Create Rule
  const handleCreateRule = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFeedback(null);

    if (newRule.ruleScope !== 'default' && (!newRule.targetId || String(newRule.targetId).trim() === '')) {
      const scopeName =
        newRule.ruleScope === 'category'
          ? 'vehicle category'
          : newRule.ruleScope === 'partner'
          ? 'partner'
          : 'vehicle';
      setFeedback({ type: 'error', message: `Please select a ${scopeName} for this rule.` });
      setIsSubmitting(false);
      return;
    }

    try {
      const payload = {
        name: newRule.name.trim(),
        ruleScope: newRule.ruleScope,
        commissionType: newRule.commissionType,
        commissionValue: Number(newRule.commissionValue),
        priority: Number(newRule.priority || 0),
        targetId: newRule.ruleScope !== 'default' && newRule.targetId ? newRule.targetId : null,
        active: newRule.isActive,
      };

      await financeService.createCommissionRule(payload);
      setFeedback({ type: 'success', message: `Commission rule "${newRule.name}" created successfully in DB.` });
      setIsCreateModalOpen(false);
      setNewRule({
        name: '',
        ruleScope: 'category',
        commissionType: 'percentage',
        commissionValue: 15,
        priority: 15,
        targetId: targets.categories[0]?.id || '',
        isActive: true,
      });
      await loadData();
    } catch (err) {
      console.error('Create commission rule error:', err);
      setFeedback({ type: 'error', message: err.message || 'Failed to create commission rule' });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Update Rule
  const handleUpdateRule = async (e) => {
    e.preventDefault();
    if (!editingRule) return;

    if (editingRule.ruleScope !== 'default' && (!editingRule.targetId || String(editingRule.targetId).trim() === '')) {
      const scopeName =
        editingRule.ruleScope === 'category'
          ? 'vehicle category'
          : editingRule.ruleScope === 'partner'
          ? 'partner'
          : 'vehicle';
      setFeedback({ type: 'error', message: `Please select a ${scopeName} for this rule.` });
      return;
    }

    setIsSubmitting(true);
    setFeedback(null);
    setFeedback(null);

    try {
      const payload = {
        name: editingRule.name.trim(),
        ruleScope: editingRule.ruleScope,
        commissionType: editingRule.commissionType,
        commissionValue: Number(editingRule.commissionValue),
        priority: Number(editingRule.priority || 0),
        targetId: editingRule.ruleScope !== 'default' && editingRule.targetId ? editingRule.targetId : null,
        active: editingRule.active,
      };

      await financeService.updateCommissionRule(editingRule.id, payload);
      setFeedback({ type: 'success', message: `Commission rule "${editingRule.name}" updated successfully.` });
      setEditingRule(null);
      await loadData();
    } catch (err) {
      console.error('Update commission rule error:', err);
      setFeedback({ type: 'error', message: err.message || 'Failed to update commission rule' });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Toggle Active directly
  const handleToggleActive = async (rule) => {
    try {
      const newStatus = !rule.active;
      // Optimistic update
      setRules((prev) =>
        prev.map((r) => (r.id === rule.id ? { ...r, active: newStatus } : r))
      );

      await financeService.updateCommissionRule(rule.id, { active: newStatus });
      setFeedback({
        type: 'success',
        message: `Rule "${rule.name}" is now ${newStatus ? 'active' : 'deactivated'}.`,
      });
    } catch (err) {
      console.error('Toggle status error:', err);
      setFeedback({ type: 'error', message: 'Failed to toggle rule status' });
      await loadData();
    }
  };

  // Handle Delete Confirmation
  const confirmDeleteRule = async () => {
    if (!ruleToDelete) return;
    setIsDeleting(true);
    try {
      await financeService.deleteCommissionRule(ruleToDelete.id);
      setFeedback({ type: 'success', message: `Rule "${ruleToDelete.name}" deleted successfully.` });
      setRuleToDelete(null);
      await loadData();
    } catch (err) {
      console.error('Delete rule error:', err);
      setFeedback({ type: 'error', message: err.message || 'Failed to delete rule' });
    } finally {
      setIsDeleting(false);
    }
  };

  // Filtered rules
  const filteredRules = useMemo(() => {
    return rules.filter((r) => {
      // Scope filter
      if (scopeFilter !== 'all' && r.ruleScope !== scopeFilter) return false;
      // Status filter
      if (statusFilter === 'active' && !r.active) return false;
      if (statusFilter === 'deactivated' && r.active) return false;
      // Search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = (r.name || '').toLowerCase().includes(q);
        const matchesTarget = (r.target || '').toLowerCase().includes(q);
        const matchesId = (r.id || '').toLowerCase().includes(q);
        if (!matchesName && !matchesTarget && !matchesId) return false;
      }
      return true;
    });
  }, [rules, scopeFilter, statusFilter, searchQuery]);

  // Summary Metrics
  const activeCount = rules.filter((r) => r.active).length;
  const defaultRule = rules.find((r) => r.ruleScope === 'default');
  const highestPriorityRule = [...rules].sort((a, b) => (b.priority || 0) - (a.priority || 0))[0];

  const columns = [
    {
      header: 'Rule Name',
      accessor: 'name',
      sortable: true,
      cell: ({ row }) => (
        <div>
          <p className="font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-1.5">
            {row.name}
            {row.ruleScope === 'default' && (
              <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                BASE
              </span>
            )}
          </p>
          <span className="font-mono text-[11px] text-gray-400">{row.id}</span>
        </div>
      ),
    },
    {
      header: 'Scope',
      accessor: 'ruleScope',
      sortable: true,
      cell: ({ value }) => {
        const scopeStyles = {
          default: 'bg-gray-500/10 text-gray-700 dark:text-gray-300 border-gray-500/20',
          category: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
          partner: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
          vehicle: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
        };
        const scopeIcons = {
          default: <Sliders className="w-3 h-3 inline mr-1" />,
          category: <Layers className="w-3 h-3 inline mr-1" />,
          partner: <Building2 className="w-3 h-3 inline mr-1" />,
          vehicle: <Car className="w-3 h-3 inline mr-1" />,
        };
        return (
          <span
            className={`uppercase text-[11px] font-semibold px-2 py-0.5 rounded border ${
              scopeStyles[value] || 'bg-brand-500/10 text-brand-500 border-brand-500/20'
            }`}
          >
            {scopeIcons[value]}
            {value}
          </span>
        );
      },
    },
    {
      header: 'Applies To',
      accessor: 'target',
      cell: ({ row }) => (
        <span className="text-xs font-medium text-gray-800 dark:text-gray-200">
          {row.target || (row.ruleScope === 'default' ? 'Global Platform Default' : '—')}
        </span>
      ),
    },
    {
      header: 'Commission',
      accessor: 'commissionValue',
      sortable: true,
      cell: ({ row }) => {
        const isPercentage = row.commissionType !== 'fixed';
        return (
          <div className="flex items-baseline gap-1">
            <span className="font-bold text-sm text-brand-600 dark:text-brand-400">
              {isPercentage ? `${row.commissionValue}%` : `₹${row.commissionValue}`}
            </span>
            <span className="text-[10px] text-gray-400 uppercase">
              {isPercentage ? 'revenue share' : 'flat fee'}
            </span>
          </div>
        );
      },
    },
    {
      header: 'Priority',
      accessor: 'priority',
      sortable: true,
      cell: ({ value }) => (
        <span className="text-xs font-mono font-medium px-2 py-0.5 rounded bg-gray-100 dark:bg-dark-elevated text-gray-700 dark:text-gray-300">
          Level {value}
        </span>
      ),
    },
    {
      header: 'Status',
      accessor: 'active',
      sortable: true,
      cell: ({ row }) => (
        <button
          type="button"
          onClick={() => handleToggleActive(row)}
          className="inline-flex items-center gap-1.5 focus:outline-none group cursor-pointer"
          title={`Click to ${row.active ? 'deactivate' : 'activate'}`}
        >
          <Badge status={row.active ? 'active' : 'deactivated'} />
          {row.active ? (
            <ToggleRight className="w-4 h-4 text-emerald-500 group-hover:scale-110 transition-transform" />
          ) : (
            <ToggleLeft className="w-4 h-4 text-gray-400 group-hover:scale-110 transition-transform" />
          )}
        </button>
      ),
    },
    {
      header: 'Actions',
      key: 'actions',
      align: 'right',
      cell: ({ row }) => (
        <div className="flex items-center justify-end gap-1">
          <Button
            size="xs"
            variant="ghost"
            icon={Edit2}
            onClick={() => setEditingRule({ ...row })}
            title="Edit Rule"
          >
            Edit
          </Button>
          <Button
            size="xs"
            variant="ghost"
            icon={Trash2}
            className="text-rose-500 hover:text-rose-600 hover:bg-rose-500/10"
            onClick={() => setRuleToDelete(row)}
            title="Delete Rule"
          />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        title="Commission Rules"
        description="Configure marketplace revenue share. System applies rules using priority hierarchy: Vehicle > Partner > Category > Default."
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              icon={RefreshCw}
              onClick={loadData}
              disabled={loading}
            >
              Refresh
            </Button>
            <Button
              size="sm"
              onClick={() => setIsCreateModalOpen(true)}
              icon={Plus}
            >
              Create Rule
            </Button>
          </div>
        }
      />

      {/* Hierarchy Flow Visual */}
      <div className="p-3.5 rounded-xl border border-blue-500/20 bg-blue-500/5 dark:bg-blue-500/10 flex flex-wrap items-center justify-between gap-3 text-xs text-blue-700 dark:text-blue-300">
        <div className="flex items-center gap-2 font-medium">
          <ShieldCheck className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          <span>Execution Hierarchy:</span>
        </div>
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="font-semibold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-700 dark:text-emerald-300">
            1. Individual Vehicle
          </span>
          <span className="text-gray-400 font-bold">&gt;</span>
          <span className="font-semibold px-2 py-0.5 rounded bg-purple-500/20 text-purple-700 dark:text-purple-300">
            2. Specific Partner
          </span>
          <span className="text-gray-400 font-bold">&gt;</span>
          <span className="font-semibold px-2 py-0.5 rounded bg-blue-500/20 text-blue-700 dark:text-blue-300">
            3. Vehicle Category
          </span>
          <span className="text-gray-400 font-bold">&gt;</span>
          <span className="font-semibold px-2 py-0.5 rounded bg-gray-500/20 text-gray-700 dark:text-gray-300">
            4. Global Default
          </span>
        </div>
      </div>

      {/* Metrics Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl border border-gray-200 dark:border-dark-border bg-white dark:bg-dark-card shadow-sm">
          <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
            Total Rules
          </span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold text-gray-900 dark:text-gray-100">{rules.length}</span>
            <span className="text-xs text-emerald-500 font-medium">{activeCount} active</span>
          </div>
        </div>

        <div className="p-4 rounded-xl border border-gray-200 dark:border-dark-border bg-white dark:bg-dark-card shadow-sm">
          <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
            Global Default Rate
          </span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold text-brand-600 dark:text-brand-400">
              {defaultRule ? `${defaultRule.commissionValue}%` : 'Not Set'}
            </span>
            <span className="text-xs text-gray-400">Base Fallback</span>
          </div>
        </div>

        <div className="p-4 rounded-xl border border-gray-200 dark:border-dark-border bg-white dark:bg-dark-card shadow-sm">
          <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
            Highest Priority Rule
          </span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-sm font-semibold truncate text-gray-900 dark:text-gray-100 max-w-[150px]">
              {highestPriorityRule ? highestPriorityRule.name : 'None'}
            </span>
            <span className="text-xs font-mono text-purple-600 dark:text-purple-400">
              {highestPriorityRule ? `Level ${highestPriorityRule.priority}` : '—'}
            </span>
          </div>
        </div>

        <div className="p-4 rounded-xl border border-gray-200 dark:border-dark-border bg-white dark:bg-dark-card shadow-sm">
          <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
            Category & Partner Overrides
          </span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold text-purple-600 dark:text-purple-400">
              {rules.filter((r) => r.ruleScope !== 'default').length}
            </span>
            <span className="text-xs text-gray-400">Special Tiers</span>
          </div>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`p-3.5 rounded-lg border text-sm flex items-center justify-between ${
            feedback.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400'
              : 'bg-rose-500/10 border-rose-500/20 text-rose-600 dark:text-rose-400'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-xs opacity-70 hover:opacity-100 underline ml-3"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Filter Slot for DataTable */}
      <DataTable
        columns={columns}
        data={filteredRules}
        total={filteredRules.length}
        page={1}
        limit={25}
        loading={loading}
        onSearchChange={setSearchQuery}
        searchValue={searchQuery}
        searchPlaceholder="Search by rule name, target, or ID..."
        filterSlot={
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Select
              value={scopeFilter}
              onChange={(e) => setScopeFilter(e.target.value)}
              options={[
                { value: 'all', label: 'All Scopes' },
                { value: 'default', label: 'Default' },
                { value: 'category', label: 'Category' },
                { value: 'partner', label: 'Partner' },
                { value: 'vehicle', label: 'Vehicle' },
              ]}
              className="text-xs py-1.5"
            />
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              options={[
                { value: 'all', label: 'All Status' },
                { value: 'active', label: 'Active' },
                { value: 'deactivated', label: 'Deactivated' },
              ]}
              className="text-xs py-1.5"
            />
          </div>
        }
      />

      {/* Create Commission Rule Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Create Platform Commission Rule"
      >
        <form onSubmit={handleCreateRule} className="space-y-4">
          <Input
            label="Rule Name"
            placeholder="e.g. Electric Vehicle Promotional Tier"
            value={newRule.name}
            onChange={(e) => setNewRule({ ...newRule, name: e.target.value })}
            required
          />

          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Scope"
              value={newRule.ruleScope}
              onChange={(e) => {
                const scope = e.target.value;
                let defaultTarget = '';
                if (scope === 'category' && targets.categories.length > 0) {
                  defaultTarget = targets.categories[0].id;
                } else if (scope === 'partner' && targets.partners.length > 0) {
                  defaultTarget = targets.partners[0].id;
                } else if (scope === 'vehicle' && targets.vehicles.length > 0) {
                  defaultTarget = targets.vehicles[0].id;
                }
                setNewRule({
                  ...newRule,
                  ruleScope: scope,
                  targetId: defaultTarget,
                });
              }}
              options={[
                { value: 'default', label: 'Global Platform Default' },
                { value: 'category', label: 'Vehicle Category' },
                { value: 'partner', label: 'Specific Partner' },
                { value: 'vehicle', label: 'Individual Vehicle' },
              ]}
            />

            <Select
              label="Commission Type"
              value={newRule.commissionType}
              onChange={(e) => setNewRule({ ...newRule, commissionType: e.target.value })}
              options={[
                { value: 'percentage', label: 'Percentage (%)' },
                { value: 'fixed', label: 'Fixed Amount (₹)' },
              ]}
            />
          </div>

          {/* Scope-dependent Target Selector */}
          {newRule.ruleScope === 'category' && (
            <Select
              label="Select Vehicle Category"
              value={newRule.targetId}
              onChange={(e) => setNewRule({ ...newRule, targetId: e.target.value })}
              options={[
                { value: '', label: '-- Select Category --' },
                ...targets.categories.map((c) => ({ value: c.id, label: c.name })),
              ]}
              required
            />
          )}

          {newRule.ruleScope === 'partner' && (
            <Select
              label="Select Partner"
              value={newRule.targetId}
              onChange={(e) => setNewRule({ ...newRule, targetId: e.target.value })}
              options={[
                { value: '', label: '-- Select Partner --' },
                ...targets.partners.map((p) => ({ value: p.id, label: p.name })),
              ]}
              required
            />
          )}

          {newRule.ruleScope === 'vehicle' && (
            <Select
              label="Select Vehicle"
              value={newRule.targetId}
              onChange={(e) => setNewRule({ ...newRule, targetId: e.target.value })}
              options={[
                { value: '', label: '-- Select Vehicle --' },
                ...targets.vehicles.map((v) => ({ value: v.id, label: v.name })),
              ]}
              required
            />
          )}

          <div className="grid grid-cols-2 gap-3">
            <Input
              label={newRule.commissionType === 'percentage' ? 'Commission Rate (%)' : 'Fixed Amount (₹)'}
              type="number"
              step="0.01"
              min="0"
              max={newRule.commissionType === 'percentage' ? '100' : undefined}
              value={newRule.commissionValue}
              onChange={(e) => setNewRule({ ...newRule, commissionValue: e.target.value })}
              required
            />

            <Input
              label="Priority Level (Higher overrides lower)"
              type="number"
              min="0"
              value={newRule.priority}
              onChange={(e) => setNewRule({ ...newRule, priority: e.target.value })}
              required
            />
          </div>

          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="create-active"
              checked={newRule.isActive}
              onChange={(e) => setNewRule({ ...newRule, isActive: e.target.checked })}
              className="rounded border-gray-300 dark:border-dark-border text-brand-600 focus:ring-brand-500"
            />
            <label htmlFor="create-active" className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Rule is active immediately
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-gray-200 dark:border-dark-border">
            <Button variant="ghost" onClick={() => setIsCreateModalOpen(false)} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" icon={CheckCircle2} isLoading={isSubmitting}>
              Save Commission Rule
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Commission Rule Modal */}
      {editingRule && (
        <Modal
          isOpen={Boolean(editingRule)}
          onClose={() => setEditingRule(null)}
          title={`Edit Commission Rule: ${editingRule.name}`}
        >
          <form onSubmit={handleUpdateRule} className="space-y-4">
            <Input
              label="Rule Name"
              value={editingRule.name}
              onChange={(e) => setEditingRule({ ...editingRule, name: e.target.value })}
              required
            />

            <div className="grid grid-cols-2 gap-3">
              <Select
                label="Scope"
                value={editingRule.ruleScope}
                onChange={(e) => {
                  const scope = e.target.value;
                  let defaultTarget = '';
                  if (scope === 'category' && targets.categories.length > 0) {
                    defaultTarget = targets.categories[0].id;
                  } else if (scope === 'partner' && targets.partners.length > 0) {
                    defaultTarget = targets.partners[0].id;
                  } else if (scope === 'vehicle' && targets.vehicles.length > 0) {
                    defaultTarget = targets.vehicles[0].id;
                  }
                  setEditingRule({
                    ...editingRule,
                    ruleScope: scope,
                    targetId: defaultTarget,
                  });
                }}
                options={[
                  { value: 'default', label: 'Global Platform Default' },
                  { value: 'category', label: 'Vehicle Category' },
                  { value: 'partner', label: 'Specific Partner' },
                  { value: 'vehicle', label: 'Individual Vehicle' },
                ]}
              />

              <Select
                label="Commission Type"
                value={editingRule.commissionType}
                onChange={(e) => setEditingRule({ ...editingRule, commissionType: e.target.value })}
                options={[
                  { value: 'percentage', label: 'Percentage (%)' },
                  { value: 'fixed', label: 'Fixed Amount (₹)' },
                ]}
              />
            </div>

            {/* Target Selectors for Edit */}
            {editingRule.ruleScope === 'category' && (
              <Select
                label="Vehicle Category Target"
                value={editingRule.targetId || ''}
                onChange={(e) => setEditingRule({ ...editingRule, targetId: e.target.value })}
                options={[
                  { value: '', label: '-- Select Category --' },
                  ...targets.categories.map((c) => ({ value: c.id, label: c.name })),
                ]}
              />
            )}

            {editingRule.ruleScope === 'partner' && (
              <Select
                label="Partner Target"
                value={editingRule.targetId || ''}
                onChange={(e) => setEditingRule({ ...editingRule, targetId: e.target.value })}
                options={[
                  { value: '', label: '-- Select Partner --' },
                  ...targets.partners.map((p) => ({ value: p.id, label: p.name })),
                ]}
              />
            )}

            {editingRule.ruleScope === 'vehicle' && (
              <Select
                label="Vehicle Target"
                value={editingRule.targetId || ''}
                onChange={(e) => setEditingRule({ ...editingRule, targetId: e.target.value })}
                options={[
                  { value: '', label: '-- Select Vehicle --' },
                  ...targets.vehicles.map((v) => ({ value: v.id, label: v.name })),
                ]}
              />
            )}

            <div className="grid grid-cols-2 gap-3">
              <Input
                label={editingRule.commissionType === 'percentage' ? 'Commission Rate (%)' : 'Fixed Amount (₹)'}
                type="number"
                step="0.01"
                min="0"
                max={editingRule.commissionType === 'percentage' ? '100' : undefined}
                value={editingRule.commissionValue}
                onChange={(e) => setEditingRule({ ...editingRule, commissionValue: e.target.value })}
                required
              />

              <Input
                label="Priority Level"
                type="number"
                min="0"
                value={editingRule.priority}
                onChange={(e) => setEditingRule({ ...editingRule, priority: e.target.value })}
                required
              />
            </div>

            <div className="flex items-center gap-2 pt-1">
              <input
                type="checkbox"
                id="edit-active"
                checked={editingRule.active}
                onChange={(e) => setEditingRule({ ...editingRule, active: e.target.checked })}
                className="rounded border-gray-300 dark:border-dark-border text-brand-600 focus:ring-brand-500"
              />
              <label htmlFor="edit-active" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Rule is active
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-gray-200 dark:border-dark-border">
              <Button variant="ghost" onClick={() => setEditingRule(null)} disabled={isSubmitting}>
                Cancel
              </Button>
              <Button type="submit" icon={CheckCircle2} isLoading={isSubmitting}>
                Update Commission Rule
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* Delete Rule Confirm Dialog */}
      {ruleToDelete && (
        <ConfirmDialog
          isOpen={Boolean(ruleToDelete)}
          onClose={() => setRuleToDelete(null)}
          onConfirm={confirmDeleteRule}
          title="Delete Commission Rule"
          message={`Are you sure you want to delete the commission rule "${ruleToDelete.name}"? This will permanently remove the rule from the database.`}
          confirmLabel="Delete Rule"
          variant="danger"
          isLoading={isDeleting}
        />
      )}
    </div>
  );
}
export default CommissionPage;
