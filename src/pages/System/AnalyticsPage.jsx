import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { formatCurrency } from '../../utils/formatters';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { TrendingUp, Users, Car, IndianRupee, Calendar, MapPin, Loader2, AlertCircle } from 'lucide-react';
import { dashboardService } from '../../services/dashboard.service';
import { bookingsService } from '../../services/bookings.service';
import { shopsService } from '../../services/shops.service';

export function AnalyticsPage() {
  const [activeTab, setActiveTab] = useState('financial');
  const [revenueData, setRevenueData] = useState([]);
  const [cityData, setCityData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    Promise.all([
      dashboardService.getRevenueMetrics('monthly').catch(() => ({})),
      bookingsService.getBookings().catch(() => []),
      shopsService.getShops().catch(() => []),
    ])
      .then(([revRes, bookingsList, shopsList]) => {
        if (!isMounted) return;

        // 1. Process Revenue Chart Data
        const rawTrend = revRes?.revenueData || revRes?.trend || revRes?.monthly || [];
        if (Array.isArray(rawTrend) && rawTrend.length > 0) {
          setRevenueData(
            rawTrend.map((item) => ({
              month: item.month || item.date || item.label || '—',
              gross: Number(item.gross || item.revenue || item.total || 0),
              commission: Number(item.commission || Math.round((item.gross || item.revenue || 0) * 0.15)),
              payout: Number(item.payout || Math.round((item.gross || item.revenue || 0) * 0.85)),
            }))
          );
        } else {
          setRevenueData([]);
        }

        // 2. Process Geographic City Penetration
        const cityCounts = {};
        const bookings = Array.isArray(bookingsList) ? bookingsList : [];
        const shops = Array.isArray(shopsList) ? shopsList : [];

        // Count bookings by city (from booking or shop mapping)
        bookings.forEach((b) => {
          const city = b.city || b.shopCity || b.shop?.city || 'Bengaluru';
          cityCounts[city] = (cityCounts[city] || 0) + 1;
        });

        // Also add cities from registered shops if not already in bookings
        shops.forEach((s) => {
          const city = s.city || 'Bengaluru';
          if (!cityCounts[city]) {
            cityCounts[city] = 0;
          }
        });

        const totalCityBookings = Object.values(cityCounts).reduce((acc, count) => acc + count, 0);
        const processedCities = Object.entries(cityCounts)
          .map(([city, bookingsCount]) => {
            const sharePct = totalCityBookings > 0 ? Math.round((bookingsCount / totalCityBookings) * 100) : 0;
            return {
              city,
              bookings: bookingsCount,
              share: `${sharePct}%`,
            };
          })
          .sort((a, b) => b.bookings - a.bookings);

        setCityData(processedCities);
      })
      .catch((err) => {
        console.error('Error fetching analytics data:', err);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Marketplace Analytics & BI"
        description="Strategic marketplace performance metrics, revenue trajectories, city penetration, and operational velocity."
      />

      {/* Tabs */}
      <div className="flex border-b border-gray-200 dark:border-dark-border text-xs font-semibold gap-6">
        <button
          onClick={() => setActiveTab('financial')}
          className={`pb-3 border-b-2 transition-colors ${
            activeTab === 'financial'
              ? 'border-brand-500 text-brand-500'
              : 'border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-gray-100'
          }`}
        >
          Financial Revenue & Payouts
        </button>
        <button
          onClick={() => setActiveTab('geo')}
          className={`pb-3 border-b-2 transition-colors ${
            activeTab === 'geo'
              ? 'border-brand-500 text-brand-500'
              : 'border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-gray-100'
          }`}
        >
          Geographic Distribution
        </button>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border rounded-xl">
          <Loader2 className="w-8 h-8 animate-spin text-brand-500 mb-2" />
          <p className="text-xs text-gray-500">Loading marketplace telemetry & BI metrics...</p>
        </div>
      ) : activeTab === 'financial' ? (
        <div className="space-y-6">
          {/* Revenue Chart */}
          <div className="p-5 rounded-xl bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border shadow-sm">
            <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100 mb-1">
              Monthly Financial Trajectory (INR)
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
              Gross Booking Value (GBV) vs Platform Commission vs Net Partner Payouts
            </p>

            {revenueData.length === 0 ? (
              <div className="h-64 flex flex-col items-center justify-center border border-dashed border-gray-200 dark:border-dark-border rounded-xl">
                <IndianRupee className="w-10 h-10 text-gray-300 dark:text-gray-600 mb-2" />
                <p className="text-xs font-semibold text-gray-600 dark:text-gray-300">No financial trajectory recorded yet</p>
                <p className="text-[11px] text-gray-400 mt-0.5">Financial trajectory points populate automatically as bookings and payouts occur.</p>
              </div>
            ) : (
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={revenueData}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                    <XAxis dataKey="month" stroke="#888888" fontSize={11} tickLine={false} />
                    <YAxis stroke="#888888" fontSize={11} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#111827',
                        borderColor: '#374151',
                        borderRadius: '8px',
                        color: '#fff',
                        fontSize: '12px',
                      }}
                      formatter={(val) => formatCurrency(val)}
                    />
                    <Bar dataKey="gross" fill="#3B82F6" name="Gross Booking Volume" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="commission" fill="#FF6B00" name="Platform Commission" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="payout" fill="#10B981" name="Partner Payouts" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="p-5 rounded-xl bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border shadow-sm">
          <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100 mb-4">
            City Market Penetration & Volume
          </h3>
          {cityData.length === 0 ? (
            <div className="py-12 flex flex-col items-center justify-center border border-dashed border-gray-200 dark:border-dark-border rounded-xl">
              <MapPin className="w-10 h-10 text-gray-300 dark:text-gray-600 mb-2" />
              <p className="text-xs font-semibold text-gray-600 dark:text-gray-300">No active cities or shop locations found</p>
              <p className="text-[11px] text-gray-400 mt-0.5">City volume metrics will appear as partners register rental shop locations.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {cityData.map((c) => (
                <div key={c.city} className="p-3 rounded-lg bg-gray-50 dark:bg-dark-elevated flex items-center justify-between text-xs">
                  <div>
                    <p className="font-bold text-gray-900 dark:text-gray-100">{c.city}</p>
                    <p className="text-gray-500 text-[11px]">{c.bookings} rentals completed</p>
                  </div>
                  <div className="text-right">
                    <span className="font-mono font-bold text-brand-500">{c.share}</span>
                    <p className="text-[10px] text-gray-400">of total volume</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
