import React, { useState, useMemo } from 'react';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { DocumentList } from '../../components/common/DocumentList';
import { formatDate, formatCurrency } from '../../utils/formatters';
import {
  Store,
  Car,
  MapPin,
  Clock,
  Phone,
  Mail,
  Search,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  Building2,
  Percent,
  FileText,
  IndianRupee,
  TrendingUp,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';
import { partnersService } from '../../services/partners.service';
import { ShopVehiclesModal } from '../Shops/ShopVehiclesModal';

export function PartnerShopsModal({ isOpen, onClose, partner }) {
  const [activeTab, setActiveTab] = useState('shops'); // 'shops' | 'documents'
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedShopForVehicles, setSelectedShopForVehicles] = useState(null);
  const [shops, setShops] = useState([]);
  const [partnerDocuments, setPartnerDocuments] = useState([]);
  const [bookingStats, setBookingStats] = useState({ total: 0, upcoming: 0, active: 0, completed: 0, cancelled: 0 });
  const [partnerRevenue, setPartnerRevenue] = useState(0);
  const [gongoEarnings, setGongoEarnings] = useState(0);
  const navigate = useNavigate();

  // Reset state and load partner data when partner changes
  React.useEffect(() => {
    setActiveTab('shops');
    setSearchQuery('');
    setSelectedShopForVehicles(null);

    if (!partner?.id) {
      setShops([]);
      setPartnerDocuments([]);
      return;
    }

    let isMounted = true;
    Promise.all([
      partnersService.getPartnerShops(partner.id),
      partnersService.getPartnerDocuments(partner.id),
      partnersService.getPartnerStats(partner.id),
    ]).then(([shps, docs, stats]) => {
      if (!isMounted) return;
      setShops(Array.isArray(shps) ? shps : []);
      setPartnerDocuments(Array.isArray(docs) ? docs : []);
      if (stats) {
        setBookingStats({
          total: stats.totalBookings || 0,
          upcoming: stats.upcomingBookings || 0,
          active: stats.activeBookings || 0,
          completed: stats.completedBookings || 0,
          cancelled: stats.cancelledBookings || 0,
        });
        setPartnerRevenue(stats.totalGrossRevenue || stats.revenue || 0);
        setGongoEarnings(stats.gongoCommission || stats.commission || 0);
      }
    }).catch(err => {
      console.error('Error fetching partner shops/docs:', err);
    });

    return () => { isMounted = false; };
  }, [partner?.id]);

  const filteredShops = useMemo(() => {
    return shops.filter((s) => {
      if (!searchQuery) return true;
      const q = searchQuery.toLowerCase();
      return (
        s.name.toLowerCase().includes(q) ||
        s.area.toLowerCase().includes(q) ||
        s.city.toLowerCase().includes(q) ||
        s.address.toLowerCase().includes(q) ||
        s.phone.includes(q)
      );
    });
  }, [shops, searchQuery]);

  if (!partner) return null;

  return (
    <>
      <Modal
        isOpen={isOpen && !selectedShopForVehicles}
        onClose={onClose}
        maxWidth="max-w-5xl"
        className="max-h-[92vh] flex flex-col"
      >
        <div className="-m-6 flex flex-col max-h-[92vh]">
          {/* Partner Profile Header */}
          <div className="p-6 border-b border-gray-200 dark:border-dark-border bg-gray-50/70 dark:bg-dark-elevated/40">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                    {partner.businessName}
                  </h2>
                  <span className="font-mono text-xs text-brand-500 font-semibold bg-brand-500/10 px-2 py-0.5 rounded">
                    {partner.partnerCode}
                  </span>
                  <Badge status={partner.status} />
                  <Badge status={partner.kycStatus} />
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {partner.businessType} • {partner.city}
                </p>

                <div className="flex items-center gap-4 text-xs text-gray-600 dark:text-gray-300 mt-2.5 flex-wrap">
                  <span className="flex items-center gap-1 font-mono">
                    <Phone className="w-3.5 h-3.5 text-gray-400" />
                    {partner.contactPhone}
                  </span>
                  <span className="flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5 text-gray-400" />
                    {partner.contactEmail}
                  </span>
                  <span className="flex items-center gap-1 font-semibold text-brand-600 dark:text-brand-400">
                    <Percent className="w-3.5 h-3.5" />
                    Commission Rate: {partner.commissionRate}%
                  </span>
                </div>
              </div>

              <Button
                variant="outline"
                size="sm"
                icon={ExternalLink}
                onClick={() => {
                  onClose();
                  navigate(`${ROUTES.SHOPS}?partnerId=${encodeURIComponent(partner.id)}&partner=${encodeURIComponent(partner.businessName)}`);
                }}
                className="text-xs shrink-0 self-start sm:self-auto"
              >
                View in Shops Page
              </Button>
            </div>

            {/* Partner Overview & Financials Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-5">
              {/* Left Column: Stats Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:col-span-2 gap-3">
                <div className="p-3.5 rounded-xl bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border flex items-center gap-3">
                  <div className="p-2.5 rounded-lg bg-brand-500/10 text-brand-500">
                    <Store className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[11px] text-gray-500 block">Total Shops</span>
                    <span className="text-lg font-bold text-gray-900 dark:text-gray-100">
                      {shops.length}
                    </span>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border flex items-center gap-3">
                  <div className="p-2.5 rounded-lg bg-blue-500/10 text-blue-500">
                    <Car className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[11px] text-gray-500 block">Fleet Count</span>
                    <span className="text-lg font-bold text-gray-900 dark:text-gray-100">
                      {partner.vehicleCount}
                    </span>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border flex items-center gap-3 col-span-2 sm:col-span-1">
                  <div className="p-2.5 rounded-lg bg-purple-500/10 text-purple-500">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[11px] text-gray-500 block">Total Bookings</span>
                    <span className="text-lg font-bold text-gray-900 dark:text-gray-100">
                      {bookingStats.total}
                    </span>
                    <span className="text-[10px] text-gray-400 block">
                      {bookingStats.completed} completed • {bookingStats.active} active
                    </span>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border col-span-2 sm:col-span-3 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-500" />
                    <span className="text-gray-500">KYC Status:</span>
                    <Badge status={partner.kycStatus} />
                  </div>
                  <div className="text-gray-400 text-[11px]">
                    Partner since {formatDate(partner.createdAt, 'dd MMM yyyy')}
                  </div>
                </div>
              </div>

              {/* Right Column: Two-Section Financial Card */}
              <div className="bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border rounded-xl overflow-hidden shadow-sm flex flex-col justify-between">
                <div className="px-4 py-2.5 bg-gray-50 dark:bg-dark-elevated border-b border-gray-200 dark:border-dark-border flex items-center justify-between">
                  <span className="text-[11px] font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider flex items-center gap-1.5">
                    <IndianRupee className="w-3.5 h-3.5 text-brand-500" />
                    Partner Financials
                  </span>
                  <span className="text-[10px] text-brand-600 dark:text-brand-400 font-semibold bg-brand-500/10 px-2 py-0.5 rounded">
                    Rate: {partner.commissionRate}%
                  </span>
                </div>

                {/* TOP SECTION: Partner Revenue */}
                <div className="p-4 border-b border-gray-200 dark:border-dark-border bg-white dark:bg-dark-card">
                  <span className="text-[11px] font-medium text-gray-500 dark:text-gray-400 block">
                    Partner Revenue
                  </span>
                  <span className="text-2xl font-bold text-gray-900 dark:text-gray-100 font-mono mt-0.5 block">
                    {formatCurrency(partnerRevenue)}
                  </span>
                  <span className="text-[10px] text-gray-400 block mt-0.5">
                    Total realized booking business volume
                  </span>
                </div>

                {/* BOTTOM SECTION: GONGO Earnings */}
                <div className="p-4 bg-orange-50/60 dark:bg-orange-950/20">
                  <span className="text-[11px] font-medium text-brand-700 dark:text-brand-300 block">
                    GONGO Earnings
                  </span>
                  <span className="text-2xl font-bold text-brand-600 dark:text-brand-400 font-mono mt-0.5 block">
                    {formatCurrency(gongoEarnings)}
                  </span>
                  <span className="text-[10px] text-gray-500 dark:text-gray-400 block mt-0.5">
                    Platform commission retained ({partner.commissionRate}%)
                  </span>
                </div>
              </div>
            </div>

            {/* Navigation Tabs */}
            <div className="flex items-center gap-2 mt-6 border-b border-gray-200 dark:border-dark-border -mb-6">
              <button
                type="button"
                onClick={() => setActiveTab('shops')}
                className={`pb-3 px-3 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
                  activeTab === 'shops'
                    ? 'border-brand-500 text-brand-500'
                    : 'border-transparent text-gray-500 hover:text-gray-800 dark:hover:text-gray-200'
                }`}
              >
                <Store className="w-4 h-4" />
                <span>Rental Shops ({shops.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('documents')}
                className={`pb-3 px-3 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
                  activeTab === 'documents'
                    ? 'border-brand-500 text-brand-500'
                    : 'border-transparent text-gray-500 hover:text-gray-800 dark:hover:text-gray-200'
                }`}
              >
                <FileText className="w-4 h-4" />
                <span>Partner Documents ({partnerDocuments.length})</span>
              </button>
            </div>
          </div>

          {/* TAB 1: SHOPS & OUTLETS */}
          {activeTab === 'shops' && (
            <div className="flex flex-col flex-1 overflow-hidden">
              {/* Search bar inside modal */}
              <div className="p-4 border-b border-gray-200 dark:border-dark-border bg-white dark:bg-dark-card flex items-center justify-between gap-3">
                <div className="w-full sm:w-80">
                  <Input
                    placeholder="Search shops by name, area, address..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    icon={Search}
                    className="text-xs py-1.5 bg-gray-50 dark:bg-dark-elevated"
                  />
                </div>
                <span className="text-xs text-gray-500 font-medium hidden sm:inline">
                  Click any shop to view its vehicles
                </span>
              </div>

              {/* Shop List */}
              <div className="p-6 overflow-y-auto space-y-3 flex-1 bg-gray-50/30 dark:bg-dark-bg/40">
                {filteredShops.length === 0 ? (
                  <div className="text-center py-12 bg-white dark:bg-dark-card border border-dashed border-gray-300 dark:border-dark-border rounded-xl p-8">
                    <Store className="w-10 h-10 text-gray-400 mx-auto mb-2 opacity-50" />
                    <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                      No shops found
                    </h4>
                    <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
                      {searchQuery
                        ? 'Try searching with a different keyword.'
                        : 'No rental shop outlets are currently registered for this partner.'}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredShops.map((shop) => (
                      <div
                        key={shop.id}
                        onClick={() => setSelectedShopForVehicles(shop)}
                        className="group bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border rounded-xl p-4 shadow-sm hover:border-brand-500 hover:shadow-md transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="font-semibold text-gray-900 dark:text-gray-100 group-hover:text-brand-500 transition-colors text-base">
                              {shop.name}
                            </h4>
                            <span className="font-mono text-[10px] text-gray-400 bg-gray-100 dark:bg-dark-elevated px-1.5 py-0.5 rounded">
                              {shop.id}
                            </span>
                            <Badge status={shop.status} />
                            <Badge status={shop.verificationStatus} />
                          </div>

                          <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400 flex-wrap">
                            <span className="flex items-center gap-1 font-medium text-gray-700 dark:text-gray-300">
                              <MapPin className="w-3.5 h-3.5 text-gray-400" />
                              {shop.area}, {shop.city}
                            </span>
                            <span className="text-gray-400">•</span>
                            <span>{shop.address}</span>
                          </div>

                          <div className="flex items-center gap-4 text-xs text-gray-500 flex-wrap">
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3 text-gray-400" />
                              {shop.operatingHours}
                            </span>
                            <span className="flex items-center gap-1 font-mono">
                              <Phone className="w-3 h-3 text-gray-400" />
                              {shop.phone}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-gray-100 dark:border-dark-border">
                          <div className="text-left sm:text-right">
                            <span className="text-[11px] text-gray-400 block">Assigned Fleet</span>
                            <span className="inline-flex items-center gap-1 font-bold text-sm text-gray-900 dark:text-gray-100">
                              <Car className="w-4 h-4 text-brand-500" />
                              {shop.vehicleCount} vehicles
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedShopForVehicles(shop);
                            }}
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg bg-brand-500 text-white hover:bg-brand-600 shadow-sm shadow-brand-500/20 transition-all shrink-0"
                          >
                            <span>View Vehicles</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: PARTNER DOCUMENTS */}
          {activeTab === 'documents' && (
            <div className="p-6 overflow-y-auto space-y-4 flex-1 bg-gray-50/30 dark:bg-dark-bg/40">
              <div>
                <h4 className="text-sm font-bold text-gray-900 dark:text-gray-100">
                  Partner Regulatory & Business Documents
                </h4>
                <p className="text-xs text-gray-500">
                  PAN, GST Certificate, Rental Operator License, Shop Leases, and Bank Mandates for {partner.businessName}
                </p>
              </div>

              <DocumentList
                documents={partnerDocuments}
                entityName={partner.businessName}
                categories={['All', 'Identity', 'Business', 'Address', 'Bank']}
                emptyMessage="No partner documents found."
              />
            </div>
          )}

          {/* Footer */}
          <div className="p-4 border-t border-gray-200 dark:border-dark-border bg-gray-50/70 dark:bg-dark-card flex items-center justify-between text-xs text-gray-500">
            <span>Partner Code: <b className="font-mono">{partner.partnerCode}</b></span>
            <Button variant="secondary" size="sm" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      </Modal>

      {/* Nested Shop Vehicles Modal */}
      {selectedShopForVehicles && (
        <ShopVehiclesModal
          isOpen={!!selectedShopForVehicles}
          onClose={() => {
            setSelectedShopForVehicles(null);
            onClose();
          }}
          onBack={() => setSelectedShopForVehicles(null)}
          shop={selectedShopForVehicles}
          partnerName={partner.businessName}
        />
      )}
    </>
  );
}
