import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import {
  Users,
  Briefcase,
  Car,
  CalendarDays,
  IndianRupee,
  AlertTriangle,
  RotateCcw,
  CheckCircle2,
  TrendingUp,
  ArrowUpRight,
  ShieldCheck,
  FileCheck2,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { formatCurrency } from '../../utils/formatters';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';
import { dashboardService } from '../../services/dashboard.service';

export function DashboardPage() {
  const [timeRange, setTimeRange] = useState('weekly');
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    overview: {
      totalCustomers: 0,
      activePartners: 0,
      activeVehicles: 0,
      activeBookings: 0,
      todayGrossRevenue: 0,
      totalRevenue: 0,
      platformCommission: 0,
      pendingKycRequests: 0,
      pendingRefunds: 0,
      activeDisputes: 0,
    },
    domainStats: {
      customers: { total: 0, active: 0 },
      partners: { total: 0, active: 0, verifiedKyc: 0 },
      vehicles: { total: 0, active: 0, available: 0, rented: 0 },
      bookings: { total: 0, ongoing: 0, completed: 0, cancelled: 0 },
    },
  });

  const [bookingTrendData, setBookingTrendData] = useState([]);
  const [categoryDistributionData, setCategoryDistributionData] = useState([]);
  const [urgentAlerts, setUrgentAlerts] = useState({
    pendingKycCount: 0,
    pendingVehicleCount: 0,
    pendingRefundsCount: 0,
    openDisputesCount: 0,
  });

  useEffect(() => {
    let isMounted = true;

    Promise.allSettled([
      dashboardService.getOverviewStats(),
      dashboardService.getCategoryDistribution(),
      dashboardService.getUrgentAlerts(),
    ]).then(([overviewResult, categoryResult, alertsResult]) => {
      if (!isMounted) return;

      if (overviewResult.status === 'fulfilled' && overviewResult.value) {
        const data = overviewResult.value;
        setStats(prev => ({
          overview: {
            ...prev.overview,
            ...(data.overview || {}),
            totalCustomers: data.overview?.totalCustomers ?? data.customers?.total ?? 0,
            activePartners: data.overview?.activePartners ?? data.partners?.active ?? 0,
            activeVehicles: data.overview?.activeVehicles ?? data.vehicles?.active ?? 0,
            activeBookings: data.overview?.activeBookings ?? data.bookings?.active ?? 0,
            totalRevenue: data.overview?.totalRevenue ?? data.revenue?.grossVolume ?? data.payments?.grossVolume ?? 0,
            platformCommission: data.overview?.platformCommission ?? data.commission?.totalCommission ?? 0,
          },
          domainStats: {
            customers: data.domainStats?.customers || data.customers || prev.domainStats.customers,
            partners: data.domainStats?.partners || data.partners || prev.domainStats.partners,
            vehicles: data.domainStats?.vehicles || data.vehicles || prev.domainStats.vehicles,
            bookings: data.domainStats?.bookings || data.bookings || prev.domainStats.bookings,
          },
        }));
      }

      if (categoryResult.status === 'fulfilled' && Array.isArray(categoryResult.value)) {
        const formatted = categoryResult.value.map((item) => ({
          ...item,
          value: Number(item.value ?? item.count ?? 0),
        }));
        setCategoryDistributionData(formatted);
      }

      if (alertsResult.status === 'fulfilled' && alertsResult.value) {
        const data = alertsResult.value;
        setUrgentAlerts(prev => ({
          ...prev,
          pendingKycCount: data.pendingPartnerKyc ?? data.pendingKYC ?? data.pendingKycCount ?? 0,
          pendingVehicleCount: data.pendingVehicleCount ?? data.pendingVehicleDocs ?? 0,
          pendingRefundsCount: data.failedPayments ?? data.pendingRefundsCount ?? 0,
          openDisputesCount: data.openDisputes ?? data.openDisputesCount ?? data.suspiciousActivities ?? 0,
        }));
      }
    });

    return () => { isMounted = false; };
  }, []);

  useEffect(() => {
    let isMounted = true;
    dashboardService.getRevenueMetrics(timeRange).then((data) => {
      if (isMounted && data) {
        const trend = data.trends || data.revenueData || data.trend || data.daily || [];
        setBookingTrendData(Array.isArray(trend) ? trend : []);
      }
    });
    return () => { isMounted = false; };
  }, [timeRange]);

  const totalRevenue = stats.overview?.totalRevenue || stats.overview?.todayGrossRevenue || 0;
  const platformCut = stats.overview?.platformCommission || Math.round(totalRevenue * 0.15);
  const partnerPayout = totalRevenue - platformCut;

  return (
    <div className="space-y-6">
      {/* Top Banner & Header */}
      <PageHeader
        title="Operations Dashboard"
        description="Real-time marketplace telemetry, fleet utilization, and financial settlement overview."
        actions={
          <div className="flex items-center gap-2">
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="text-xs bg-white dark:bg-dark-card border border-gray-300 dark:border-dark-border rounded-lg px-3 py-2 text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-brand-500"
            >
              <option value="today">Today</option>
              <option value="weekly">This Week</option>
              <option value="monthly">This Month</option>
              <option value="year">Full Year</option>
            </select>
          </div>
        }
      />

      {/* Urgent Operational Alerts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 rounded-xl border border-amber-500/30 bg-amber-500/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-amber-500/20 text-amber-600 dark:text-amber-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-gray-900 dark:text-gray-100">
                {urgentAlerts.pendingKycCount} Partner KYC Requests Pending
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-400">
                Awaiting Aadhaar, PAN and business registration approval
              </p>
            </div>
          </div>
          <Button
            size="sm"
            variant="outline"
            className="text-xs"
            onClick={() => navigate(ROUTES.VERIFY_PARTNERS)}
          >
            Review Queue
          </Button>
        </div>

        <div className="p-4 rounded-xl border border-blue-500/30 bg-blue-500/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-blue-500/20 text-blue-600 dark:text-blue-400">
              <FileCheck2 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-gray-900 dark:text-gray-100">
                {urgentAlerts.pendingVehicleCount} Vehicles Pending Verification
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-400">
                RC, Insurance and PUC certificates requiring inspection
              </p>
            </div>
          </div>
          <Button
            size="sm"
            variant="outline"
            className="text-xs"
            onClick={() => navigate(ROUTES.VERIFY_VEHICLES)}
          >
            Inspect Docs
          </Button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Gross Revenue */}
        <div className="p-5 rounded-xl bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border shadow-sm">
          <div className="flex items-center justify-between text-gray-500 dark:text-gray-400 text-xs font-semibold uppercase tracking-wider">
            <span>Gross Revenue</span>
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <IndianRupee className="w-4 h-4" />
            </div>
          </div>
          <p className="mt-2 text-2xl font-black tracking-tight text-gray-900 dark:text-gray-100">
            {formatCurrency(totalRevenue)}
          </p>
          <div className="mt-2 flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>+14.8% vs last week</span>
          </div>
        </div>

        {/* Platform Commission */}
        <div className="p-5 rounded-xl bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border shadow-sm">
          <div className="flex items-center justify-between text-gray-500 dark:text-gray-400 text-xs font-semibold uppercase tracking-wider">
            <span>Platform Commission (15%)</span>
            <div className="p-2 rounded-lg bg-brand-500/10 text-brand-500">
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </div>
          <p className="mt-2 text-2xl font-black tracking-tight text-gray-900 dark:text-gray-100">
            {formatCurrency(platformCut)}
          </p>
          <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
            Partner Payouts: <span className="font-semibold">{formatCurrency(partnerPayout)}</span>
          </div>
        </div>

        {/* Total Bookings */}
        <div className="p-5 rounded-xl bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border shadow-sm">
          <div className="flex items-center justify-between text-gray-500 dark:text-gray-400 text-xs font-semibold uppercase tracking-wider">
            <span>Active & Total Bookings</span>
            <div className="p-2 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400">
              <CalendarDays className="w-4 h-4" />
            </div>
          </div>
          <p className="mt-2 text-2xl font-black tracking-tight text-gray-900 dark:text-gray-100">
            {stats.domainStats?.bookings?.total ?? 0} <span className="text-sm font-normal text-gray-500">/ {stats.overview?.activeBookings ?? 0} active</span>
          </p>
          <div className="mt-2 text-xs text-gray-500 dark:text-gray-400 flex items-center gap-2">
            <span className="text-emerald-500 font-medium">{stats.domainStats?.bookings?.completed ?? 0} Completed</span>
            <span>•</span>
            <span className="text-rose-500 font-medium">{stats.domainStats?.bookings?.cancelled ?? 0} Cancelled</span>
          </div>
        </div>

        {/* Fleet & Partner Health */}
        <div className="p-5 rounded-xl bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border shadow-sm">
          <div className="flex items-center justify-between text-gray-500 dark:text-gray-400 text-xs font-semibold uppercase tracking-wider">
            <span>Marketplace Inventory</span>
            <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
              <Car className="w-4 h-4" />
            </div>
          </div>
          <p className="mt-2 text-2xl font-black tracking-tight text-gray-900 dark:text-gray-100">
            {stats.domainStats?.vehicles?.total ?? 0} <span className="text-sm font-normal text-gray-500">vehicles</span>
          </p>
          <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
            Across <span className="font-semibold text-gray-900 dark:text-gray-100">{stats.overview?.activePartners ?? 0} active partners</span>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Booking & Revenue Trends Area Chart */}
        <div className="lg:col-span-2 p-5 rounded-xl bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100">
                Booking Activity & Revenue Volume
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Velocity of rental bookings and marketplace volume
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="flex items-center gap-1 text-brand-500 font-medium">
                <span className="w-2.5 h-2.5 rounded-full bg-brand-500 inline-block" />
                Bookings
              </span>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={bookingTrendData}>
                <defs>
                  <linearGradient id="gongoOrange" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FF6B00" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#FF6B00" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                <XAxis dataKey="date" stroke="#888888" fontSize={11} tickLine={false} />
                <YAxis stroke="#888888" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#111827',
                    borderColor: '#374151',
                    borderRadius: '8px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="bookings"
                  stroke="#FF6B00"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#gongoOrange)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right: Fleet Category Distribution */}
        <div className="p-5 rounded-xl bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border shadow-sm flex flex-col">
          <div>
            <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100">
              Fleet by Category
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Active inventory distribution
            </p>
          </div>

          <div className="h-48 w-full my-auto">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryDistributionData.filter((d) => d.value > 0)}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {categoryDistributionData.filter((d) => d.value > 0).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-gray-100 dark:border-dark-border text-xs">
            {categoryDistributionData.map((item) => (
              <div key={item.name} className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="text-gray-600 dark:text-gray-400">{item.name}:</span>
                <span className="font-semibold text-gray-900 dark:text-gray-100">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
