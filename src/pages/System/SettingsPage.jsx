import { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import {
  CheckCircle2,
  Save,
  AlertCircle,
  Plus,
  Trash2,
} from 'lucide-react';
import { systemService } from '../../services/system.service';
import { formatCurrency } from '../../utils/formatters';

function roundMoney(val) {
  const num = Number(val || 0);
  if (Number.isNaN(num)) return 0;
  return Math.round((num + Number.EPSILON) * 100) / 100;
}

function getDerivedNoticeRange(rules, index) {
  if (!rules || rules.length === 0) return '';
  const current = rules[index];
  const currentHours = Number(current?.noticeHours || 0);

  if (index === 0) {
    return `0–${currentHours}h`;
  }

  const prev = rules[index - 1];
  const prevHours = Number(prev?.noticeHours || 0);

  if (index === rules.length - 1) {
    const base = prevHours > 0 ? prevHours : currentHours;
    return `${base}+h`;
  }

  return `${prevHours}–${currentHours}h`;
}

export function SettingsPage() {
  // ── Platform Fees State (Bike) ──
  const [platformFees, setPlatformFees] = useState({
    serviceCharge: 2.50,
    convenienceFee: 2.00,
    gst: 18.00,
  });
  const [platformFeeErrors, setPlatformFeeErrors] = useState({});
  const [savingPlatformFees, setSavingPlatformFees] = useState(false);
  const [platformFeeSuccess, setPlatformFeeSuccess] = useState(false);
  const [platformFeeError, setPlatformFeeError] = useState(null);

  // ── Car Platform Fees State ──
  const [carPlatformFees, setCarPlatformFees] = useState({
    serviceCharge: 5.00,
    convenienceFee: 3.00,
    gst: 18.00,
  });
  const [carPlatformFeeErrors, setCarPlatformFeeErrors] = useState({});
  const [savingCarPlatformFees, setSavingCarPlatformFees] = useState(false);
  const [carPlatformFeeSuccess, setCarPlatformFeeSuccess] = useState(false);
  const [carPlatformFeeError, setCarPlatformFeeError] = useState(null);

  // ── Cancellation Rules State ──
  const [vehicleTypeFilter, setVehicleTypeFilter] = useState('all'); // 'all' | 'bike' | 'car'
  const [cancellationRules, setCancellationRules] = useState({
    bike: [
      { tier: 1, noticeHours: 6, refundPercentage: 0 },
      { tier: 2, noticeHours: 12, refundPercentage: 50 },
      { tier: 3, noticeHours: 24, refundPercentage: 100 },
    ],
    car: [
      { tier: 1, noticeHours: 12, refundPercentage: 0 },
      { tier: 2, noticeHours: 24, refundPercentage: 50 },
      { tier: 3, noticeHours: 24, refundPercentage: 100 },
    ],
  });
  const [committedRules, setCommittedRules] = useState(null);
  const [isCancellationDirty, setIsCancellationDirty] = useState(false);
  const [loadingRules, setLoadingRules] = useState(true);
  const [savingCancellationRules, setSavingCancellationRules] = useState(false);
  const [cancellationSuccess, setCancellationSuccess] = useState(false);
  const [cancellationError, setCancellationError] = useState(null);

  // Modal dialog states
  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    vehicleType: null,
    index: null,
  });

  const [unsavedModal, setUnsavedModal] = useState({
    isOpen: false,
    nextType: null,
  });

  // ── Initial Data Loading ──
  useEffect(() => {
    let isMounted = true;

    Promise.all([
      systemService.getPlatformFees(),
      systemService.getCancellationRules(),
    ])
      .then(([feeData, rulesData]) => {
        if (isMounted) {
          if (feeData && typeof feeData === 'object') {
            const bikeData = feeData.bike || feeData;
            setPlatformFees({
              serviceCharge: bikeData.serviceCharge ?? 2.50,
              convenienceFee: bikeData.convenienceFee ?? 2.00,
              gst: bikeData.gst ?? 18.00,
            });

            if (feeData.car) {
              setCarPlatformFees({
                serviceCharge: feeData.car.serviceCharge ?? 5.00,
                convenienceFee: feeData.car.convenienceFee ?? 3.00,
                gst: feeData.car.gst ?? 18.00,
              });
            } else {
              // Fetch car fees explicitly if not returned in consolidated response
              systemService.getPlatformFees('car').then((carData) => {
                if (isMounted && carData) {
                  setCarPlatformFees({
                    serviceCharge: carData.serviceCharge ?? 5.00,
                    convenienceFee: carData.convenienceFee ?? 3.00,
                    gst: carData.gst ?? 18.00,
                  });
                }
              }).catch(() => {});
            }
          }

          if (rulesData && typeof rulesData === 'object') {
            const bike = Array.isArray(rulesData.bike) && rulesData.bike.length > 0
              ? rulesData.bike.map((r, i) => ({
                id: r.id,
                tier: i + 1,
                noticeHours: Number(r.noticeHours ?? r.notice_hours),
                refundPercentage: Number(r.refundPercentage ?? r.refund_percentage),
              }))
              : [
                { tier: 1, noticeHours: 6, refundPercentage: 0 },
                { tier: 2, noticeHours: 12, refundPercentage: 50 },
                { tier: 3, noticeHours: 24, refundPercentage: 100 },
              ];

            const car = Array.isArray(rulesData.car) && rulesData.car.length > 0
              ? rulesData.car.map((r, i) => ({
                id: r.id,
                tier: i + 1,
                noticeHours: Number(r.noticeHours ?? r.notice_hours),
                refundPercentage: Number(r.refundPercentage ?? r.refund_percentage),
              }))
              : [
                { tier: 1, noticeHours: 12, refundPercentage: 0 },
                { tier: 2, noticeHours: 24, refundPercentage: 50 },
                { tier: 3, noticeHours: 24, refundPercentage: 100 },
              ];

            const initialRules = { bike, car };
            setCancellationRules(initialRules);
            setCommittedRules(JSON.parse(JSON.stringify(initialRules)));
          }
          setLoadingRules(false);
        }
      })
      .catch((err) => {
        console.error('Failed to load settings:', err);
        if (isMounted) setLoadingRules(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // ── Dynamic Total Platform Fees calculation ──
  const serviceChargeNum = Number(platformFees.serviceCharge) || 0;
  const convenienceFeeNum = Number(platformFees.convenienceFee) || 0;
  const gstNum = Number(platformFees.gst) || 0;

  const baseCharges = roundMoney(serviceChargeNum + convenienceFeeNum);
  const gstAmount = roundMoney((baseCharges * gstNum) / 100);
  const totalPlatformFees = roundMoney(baseCharges + gstAmount);

  const handlePlatformFeeChange = (field, val) => {
    setPlatformFees((prev) => ({ ...prev, [field]: val }));

    const errors = { ...platformFeeErrors };
    const num = Number(val);

    if (val === '' || isNaN(num)) {
      errors[field] = 'Must be a valid number';
    } else if (num < 0) {
      errors[field] = 'Must be greater than or equal to 0';
    } else if (field === 'gst' && num > 100) {
      errors[field] = 'Tax rate cannot exceed 100%';
    } else {
      delete errors[field];
    }

    setPlatformFeeErrors(errors);
  };

  const handleSavePlatformFees = async (e) => {
    e.preventDefault();
    setPlatformFeeError(null);
    setPlatformFeeSuccess(false);

    const errors = {};
    const sc = Number(platformFees.serviceCharge);
    const cf = Number(platformFees.convenienceFee);
    const g = Number(platformFees.gst);

    if (isNaN(sc) || sc < 0) {
      errors.serviceCharge = 'Service Charge must be a non-negative number';
    }
    if (isNaN(cf) || cf < 0) {
      errors.convenienceFee = 'Customer Convenience Fee must be a non-negative number';
    }
    if (isNaN(g) || g < 0 || g > 100) {
      errors.gst = 'Standard GST Tax Rate must be between 0% and 100%';
    }

    if (Object.keys(errors).length > 0) {
      setPlatformFeeErrors(errors);
      return;
    }

    try {
      setSavingPlatformFees(true);
      await systemService.updatePlatformFees({
        serviceCharge: sc,
        convenienceFee: cf,
        gst: g,
      });
      setPlatformFeeSuccess(true);
      setTimeout(() => setPlatformFeeSuccess(false), 3000);
    } catch (err) {
      const msg = err.response?.data?.error?.message || err.message || 'Failed to update platform fees.';
      setPlatformFeeError(msg);
    } finally {
      setSavingPlatformFees(false);
    }
  };

  // ── Dynamic Total Car Platform Fees calculation ──
  const carServiceChargeNum = Number(carPlatformFees.serviceCharge) || 0;
  const carConvenienceFeeNum = Number(carPlatformFees.convenienceFee) || 0;
  const carGstNum = Number(carPlatformFees.gst) || 0;

  const carBaseCharges = roundMoney(carServiceChargeNum + carConvenienceFeeNum);
  const carGstAmount = roundMoney((carBaseCharges * carGstNum) / 100);
  const totalCarPlatformFees = roundMoney(carBaseCharges + carGstAmount);

  const handleCarPlatformFeeChange = (field, val) => {
    setCarPlatformFees((prev) => ({ ...prev, [field]: val }));

    const errors = { ...carPlatformFeeErrors };
    const num = Number(val);

    if (val === '' || isNaN(num)) {
      errors[field] = 'Must be a valid number';
    } else if (num < 0) {
      errors[field] = 'Must be greater than or equal to 0';
    } else if (field === 'gst' && num > 100) {
      errors[field] = 'Tax rate cannot exceed 100%';
    } else {
      delete errors[field];
    }

    setCarPlatformFeeErrors(errors);
  };

  const handleSaveCarPlatformFees = async (e) => {
    e.preventDefault();
    setCarPlatformFeeError(null);
    setCarPlatformFeeSuccess(false);

    const errors = {};
    const sc = Number(carPlatformFees.serviceCharge);
    const cf = Number(carPlatformFees.convenienceFee);
    const g = Number(carPlatformFees.gst);

    if (isNaN(sc) || sc < 0) {
      errors.serviceCharge = 'Service Charge must be a non-negative number';
    }
    if (isNaN(cf) || cf < 0) {
      errors.convenienceFee = 'Customer Convenience Fee must be a non-negative number';
    }
    if (isNaN(g) || g < 0 || g > 100) {
      errors.gst = 'Standard GST Tax Rate must be between 0% and 100%';
    }

    if (Object.keys(errors).length > 0) {
      setCarPlatformFeeErrors(errors);
      return;
    }

    try {
      setSavingCarPlatformFees(true);
      await systemService.updatePlatformFees(
        {
          serviceCharge: sc,
          convenienceFee: cf,
          gst: g,
        },
        'car',
      );
      setCarPlatformFeeSuccess(true);
      setTimeout(() => setCarPlatformFeeSuccess(false), 3000);
    } catch (err) {
      const msg = err.response?.data?.error?.message || err.message || 'Failed to update car platform fees.';
      setCarPlatformFeeError(msg);
    } finally {
      setSavingCarPlatformFees(false);
    }
  };

  // ── Cancellation Rules Handlers ──

  const handleVehicleTypeSelectorChange = (newType) => {
    if (newType === vehicleTypeFilter) return;

    if (isCancellationDirty) {
      setUnsavedModal({ isOpen: true, nextType: newType });
    } else {
      setVehicleTypeFilter(newType);
    }
  };

  const handleConfirmSwitchVehicleType = () => {
    if (committedRules) {
      setCancellationRules(JSON.parse(JSON.stringify(committedRules)));
    }
    setIsCancellationDirty(false);
    setVehicleTypeFilter(unsavedModal.nextType);
    setUnsavedModal({ isOpen: false, nextType: null });
    setCancellationError(null);
  };

  const handleRuleChange = (type, index, field, value) => {
    setCancellationRules((prev) => {
      const updatedList = [...prev[type]];
      updatedList[index] = {
        ...updatedList[index],
        [field]: value,
      };
      return {
        ...prev,
        [type]: updatedList,
      };
    });
    setIsCancellationDirty(true);
  };

  const handleAddRule = (type) => {
    setCancellationRules((prev) => {
      const currentList = prev[type] || [];
      const lastRule = currentList[currentList.length - 1];
      const nextTier = currentList.length + 1;
      const nextNoticeHours = lastRule ? Math.max(Number(lastRule.noticeHours) + 12, 12) : 12;

      const newRule = {
        tier: nextTier,
        noticeHours: nextNoticeHours,
        refundPercentage: 100,
      };

      return {
        ...prev,
        [type]: [...currentList, newRule],
      };
    });
    setIsCancellationDirty(true);
  };

  const handleDeleteRuleClick = (type, index) => {
    const list = cancellationRules[type] || [];
    if (list.length <= 1) {
      setCancellationError('At least one cancellation rule is required.');
      return;
    }
    setDeleteModal({ isOpen: true, vehicleType: type, index });
  };

  const handleConfirmDeleteRule = () => {
    const { vehicleType, index } = deleteModal;
    if (!vehicleType || index === null) return;

    setCancellationRules((prev) => {
      const list = [...prev[vehicleType]];
      list.splice(index, 1);
      // Re-sequence remaining rules 1..N
      const resequenced = list.map((rule, idx) => ({
        ...rule,
        tier: idx + 1,
      }));
      return {
        ...prev,
        [vehicleType]: resequenced,
      };
    });

    setIsCancellationDirty(true);
    setDeleteModal({ isOpen: false, vehicleType: null, index: null });
  };

  const validateRulesBeforeSave = (rules, typeLabel) => {
    if (!rules || rules.length === 0) {
      return `At least one cancellation rule is required for ${typeLabel}.`;
    }

    let prevHours = null;
    for (let i = 0; i < rules.length; i += 1) {
      const r = rules[i];
      const tierNum = i + 1;
      const hours = Number(r.noticeHours);
      const refund = Number(r.refundPercentage);

      if (r.noticeHours === '' || isNaN(hours) || hours <= 0) {
        return `[${typeLabel}] Tier ${tierNum}: Notice window must be greater than 0 hours.`;
      }
      if (r.refundPercentage === '' || isNaN(refund) || refund < 0 || refund > 100) {
        return `[${typeLabel}] Tier ${tierNum}: Refund percentage must be between 0% and 100%.`;
      }
      if (prevHours !== null && hours < prevHours) {
        return `[${typeLabel}] Tier ${tierNum}: Notice window (${hours}h) cannot be less than previous tier (${prevHours}h).`;
      }
      prevHours = hours;
    }

    return null;
  };

  const handleSaveCancellationRules = async () => {
    setCancellationError(null);
    setCancellationSuccess(false);

    let payload;

    if (vehicleTypeFilter === 'all') {
      const bikeErr = validateRulesBeforeSave(cancellationRules.bike, 'Bike');
      if (bikeErr) {
        setCancellationError(bikeErr);
        return;
      }
      const carErr = validateRulesBeforeSave(cancellationRules.car, 'Car');
      if (carErr) {
        setCancellationError(carErr);
        return;
      }

      payload = {
        vehicleType: 'all',
        bike: cancellationRules.bike.map((r, i) => ({
          tier: i + 1,
          noticeHours: Number(r.noticeHours),
          refundPercentage: Number(r.refundPercentage),
        })),
        car: cancellationRules.car.map((r, i) => ({
          tier: i + 1,
          noticeHours: Number(r.noticeHours),
          refundPercentage: Number(r.refundPercentage),
        })),
      };
    } else {
      const isBike = vehicleTypeFilter === 'bike';
      const typeLabel = isBike ? 'Bike' : 'Car';
      const targetRules = isBike ? cancellationRules.bike : cancellationRules.car;

      const err = validateRulesBeforeSave(targetRules, typeLabel);
      if (err) {
        setCancellationError(err);
        return;
      }

      payload = {
        vehicleType: vehicleTypeFilter,
        rules: targetRules.map((r, i) => ({
          tier: i + 1,
          noticeHours: Number(r.noticeHours),
          refundPercentage: Number(r.refundPercentage),
        })),
      };
    }

    try {
      setSavingCancellationRules(true);
      await systemService.updateCancellationRules(payload);

      setCommittedRules(JSON.parse(JSON.stringify(cancellationRules)));
      setIsCancellationDirty(false);
      setCancellationSuccess('Cancellation rules updated successfully.');
      setTimeout(() => setCancellationSuccess(false), 3000);
    } catch (err) {
      const msg = err.response?.data?.error?.message || err.message || 'Failed to update cancellation rules.';
      setCancellationError(msg);
    } finally {
      setSavingCancellationRules(false);
    }
  };

  const renderVehicleRulesSection = (type, title, iconEmoji) => {
    const rules = cancellationRules[type] || [];

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-gray-100 dark:border-dark-border">
          <div className="flex items-center gap-2">
            <span className="text-lg">{iconEmoji}</span>
            <h4 className="text-sm font-bold text-gray-900 dark:text-gray-100">
              {title}
            </h4>
          </div>
          <span className="text-xs text-gray-500 dark:text-gray-400">
            {rules.length} {rules.length === 1 ? 'Rule' : 'Rules'}
          </span>
        </div>

        <div className="space-y-3">
          {rules.map((rule, idx) => (
            <div
              key={`rule-${type}-${idx}`}
              className="p-4 rounded-xl bg-gray-50 dark:bg-dark-elevated border border-gray-200 dark:border-dark-border space-y-3 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-gray-900 dark:text-gray-100">
                    Tier {idx + 1}
                  </span>
                  <span className="text-[11px] font-medium text-amber-600 dark:text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full">
                    {getDerivedNoticeRange(rules, idx)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => handleDeleteRuleClick(type, idx)}
                  disabled={rules.length <= 1}
                  title={rules.length <= 1 ? 'At least one cancellation rule is required' : 'Delete rule'}
                  className="p-1.5 rounded-lg text-gray-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  label="Notice Window (Hours ≥)"
                  type="number"
                  min="1"
                  step="1"
                  value={rule.noticeHours}
                  onChange={(e) => handleRuleChange(type, idx, 'noticeHours', e.target.value)}
                  required
                />
                <Input
                  label="Refund Percentage (%)"
                  type="number"
                  min="0"
                  max="100"
                  step="1"
                  value={rule.refundPercentage}
                  onChange={(e) => handleRuleChange(type, idx, 'refundPercentage', e.target.value)}
                  required
                />
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => handleAddRule(type)}
          className="w-full py-2.5 px-3 rounded-xl border border-dashed border-gray-300 dark:border-dark-border text-xs font-semibold text-gray-600 dark:text-gray-300 hover:text-amber-600 hover:border-amber-500 hover:bg-amber-500/5 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          + Add Rule
        </button>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Platform Settings & Policies"
        description="Configure marketplace financial baselines, cancellation refund tiers, and operating constraints."
      />

      {/* ── Marketplace Financial Baselines Section ── */}
      <div className="p-5 rounded-xl bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border shadow-sm">
        <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100 mb-1">
          Marketplace Financial Baselines
        </h3>
        <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
          Default financial charges applied to customer bookings.
        </p>

        {platformFeeSuccess && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            Platform fees updated successfully.
          </div>
        )}

        {platformFeeError && (
          <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {platformFeeError}
          </div>
        )}

        <form onSubmit={handleSavePlatformFees} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Service Charge (₹)"
              type="number"
              step="0.01"
              min="0"
              value={platformFees.serviceCharge}
              onChange={(e) => handlePlatformFeeChange('serviceCharge', e.target.value)}
              error={platformFeeErrors.serviceCharge}
              required
            />

            <Input
              label="Customer Convenience Fee (₹)"
              type="number"
              step="0.01"
              min="0"
              value={platformFees.convenienceFee}
              onChange={(e) => handlePlatformFeeChange('convenienceFee', e.target.value)}
              error={platformFeeErrors.convenienceFee}
              required
            />

            <Input
              label="Standard GST Tax Rate (%)"
              type="number"
              step="0.5"
              min="0"
              max="100"
              value={platformFees.gst}
              onChange={(e) => handlePlatformFeeChange('gst', e.target.value)}
              error={platformFeeErrors.gst}
              required
            />

            <Input
              label="Total Platform Fees (₹)"
              type="text"
              value={formatCurrency(totalPlatformFees)}
              readOnly
              className="bg-gray-50 dark:bg-dark-elevated cursor-not-allowed font-semibold text-gray-900 dark:text-gray-100"
              helperText="Includes Service Charge, Convenience Fee and GST."
            />
          </div>

          <div className="flex justify-end pt-2">
            <Button
              type="submit"
              icon={Save}
              isLoading={savingPlatformFees}
              disabled={savingPlatformFees || Object.keys(platformFeeErrors).length > 0}
            >
              {savingPlatformFees ? 'Saving...' : 'Save Platform Fees'}
            </Button>
          </div>
        </form>
      </div>

      {/* ── Car Platform Fees Section ── */}
      <div className="p-5 rounded-xl bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border shadow-sm">
        <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100 mb-1">
          CAR PLATFORM FEES
        </h3>
        <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
          Financial baseline charges applied specifically to car bookings.
        </p>

        {carPlatformFeeSuccess && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            Car platform fees updated successfully.
          </div>
        )}

        {carPlatformFeeError && (
          <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {carPlatformFeeError}
          </div>
        )}

        <form onSubmit={handleSaveCarPlatformFees} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Service Charge (₹)"
              type="number"
              step="0.01"
              min="0"
              value={carPlatformFees.serviceCharge}
              onChange={(e) => handleCarPlatformFeeChange('serviceCharge', e.target.value)}
              error={carPlatformFeeErrors.serviceCharge}
              required
            />

            <Input
              label="Customer Convenience Fee (₹)"
              type="number"
              step="0.01"
              min="0"
              value={carPlatformFees.convenienceFee}
              onChange={(e) => handleCarPlatformFeeChange('convenienceFee', e.target.value)}
              error={carPlatformFeeErrors.convenienceFee}
              required
            />

            <Input
              label="GST Rate (%)"
              type="number"
              step="0.5"
              min="0"
              max="100"
              value={carPlatformFees.gst}
              onChange={(e) => handleCarPlatformFeeChange('gst', e.target.value)}
              error={carPlatformFeeErrors.gst}
              required
            />

            <Input
              label="Total Platform Fees (₹)"
              type="text"
              value={formatCurrency(totalCarPlatformFees)}
              readOnly
              className="bg-gray-50 dark:bg-dark-elevated cursor-not-allowed font-semibold text-gray-900 dark:text-gray-100"
              helperText="Includes Service Charge, Convenience Fee and GST."
            />
          </div>

          <div className="flex justify-end pt-2">
            <Button
              type="submit"
              icon={Save}
              isLoading={savingCarPlatformFees}
              disabled={savingCarPlatformFees || Object.keys(carPlatformFeeErrors).length > 0}
            >
              {savingCarPlatformFees ? 'Saving...' : 'Save Car Platform Fees'}
            </Button>
          </div>
        </form>
      </div>

      {/* ── Cancellation Policy Windows Section ── */}
      <div className="p-5 rounded-xl bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div>
            <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100 mb-1">
              Automated Cancellation & Refund Tiers
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Pre-defined statutory refund percentages according to hours prior to rental start time.
            </p>
          </div>

          {/* Vehicle Type Selector */}
          <div className="flex items-center gap-2 shrink-0">
            <label
              htmlFor="vehicle-type-select"
              className="text-xs font-semibold text-gray-700 dark:text-gray-300"
            >
              Vehicle Type:
            </label>
            <select
              id="vehicle-type-select"
              value={vehicleTypeFilter}
              onChange={(e) => handleVehicleTypeSelectorChange(e.target.value)}
              className="px-3 py-1.5 text-xs font-medium rounded-lg bg-gray-50 dark:bg-dark-elevated border border-gray-200 dark:border-dark-border text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 cursor-pointer"
            >
              <option value="all">All Vehicles</option>
              <option value="bike">Bike</option>
              <option value="car">Car</option>
            </select>
          </div>
        </div>

        {cancellationSuccess && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            {cancellationSuccess}
          </div>
        )}

        {cancellationError && (
          <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {cancellationError}
          </div>
        )}

        {loadingRules ? (
          <div className="py-8 text-center text-xs text-gray-500 dark:text-gray-400">
            Loading cancellation rules...
          </div>
        ) : (
          <div className="space-y-6">
            {vehicleTypeFilter === 'all' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {renderVehicleRulesSection('bike', 'Bike Cancellation Rules', '🏍️')}
                {renderVehicleRulesSection('car', 'Car Cancellation Rules', '🚗')}
              </div>
            )}

            {vehicleTypeFilter === 'bike' && (
              <div>
                {renderVehicleRulesSection('bike', 'Bike Cancellation Rules', '🏍️')}
              </div>
            )}

            {vehicleTypeFilter === 'car' && (
              <div>
                {renderVehicleRulesSection('car', 'Car Cancellation Rules', '🚗')}
              </div>
            )}

            <div className="flex justify-end pt-3 border-t border-gray-100 dark:border-dark-border">
              <Button
                type="button"
                onClick={handleSaveCancellationRules}
                icon={Save}
                isLoading={savingCancellationRules}
                disabled={savingCancellationRules}
              >
                {savingCancellationRules ? 'Saving...' : 'Save Cancellation Rules'}
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Delete Rule Confirmation Modal */}
      <ConfirmDialog
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, vehicleType: null, index: null })}
        onConfirm={handleConfirmDeleteRule}
        title="Delete Cancellation Rule"
        message="Are you sure you want to delete this cancellation rule?"
        confirmLabel="Delete Rule"
        cancelLabel="Cancel"
        variant="danger"
      />

      {/* Unsaved Changes Confirmation Modal */}
      <ConfirmDialog
        isOpen={unsavedModal.isOpen}
        onClose={() => setUnsavedModal({ isOpen: false, nextType: null })}
        onConfirm={handleConfirmSwitchVehicleType}
        title="Unsaved Changes"
        message="You have unsaved cancellation rule changes. Continue without saving?"
        confirmLabel="Discard & Continue"
        cancelLabel="Stay Here"
        variant="primary"
      />
    </div>
  );
}
