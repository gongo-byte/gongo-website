import { useState } from 'react';
import { FLEET_SIZE_OPTIONS, PRIMARY_VEHICLE_CATEGORIES } from '../../constants/landingConfig';
import { landingService } from '../../services/landing.service';

export function PartnerEnquiryForm() {
  const [formData, setFormData] = useState({
    name: '',
    business: '',
    phone: '',
    email: '',
    city: '',
    fleetSize: '6-15',
    vehicleCategory: 'both',
    message: '',
  });

  const [validationErrors, setValidationErrors] = useState({});
  const [submitStatus, setSubmitStatus] = useState('idle'); // 'idle' | 'submitting' | 'success' | 'error'
  const [errorMessage, setErrorMessage] = useState('');

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
    // Clear validation error on change
    if (validationErrors[id]) {
      setValidationErrors((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
    }
  };

  const validate = () => {
    const errors = {};
    if (!formData.name.trim()) {
      errors.name = 'Full Name is required';
    }
    if (!formData.business.trim()) {
      errors.business = 'Business / Shop Name is required';
    }
    const cleanPhone = formData.phone.trim();
    if (!cleanPhone || !/^[6-9]\d{9}$/.test(cleanPhone)) {
      errors.phone = 'Please enter a valid 10-digit Indian mobile number (e.g. 9876543210)';
    }
    const cleanEmail = formData.email.trim();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      errors.email = 'Please enter a valid email address';
    }
    if (!formData.city.trim()) {
      errors.city = 'Operating City is required';
    }
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    const errors = validate();
    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      return;
    }

    setSubmitStatus('submitting');

    try {
      await landingService.submitPartnerEnquiry(formData);
      setSubmitStatus('success');
      // Reset only after successful submission
      setFormData({
        name: '',
        business: '',
        phone: '',
        email: '',
        city: '',
        fleetSize: '6-15',
        vehicleCategory: 'both',
        message: '',
      });
      setValidationErrors({});
    } catch (err) {
      setSubmitStatus('error');
      setErrorMessage(
        err.message || 'Unable to submit partner enquiry right now. Please try again or reach out to support@gongo.in.'
      );
    }
  };

  return (
    <section
      id="partner-form-section"
      className="w-full max-w-5xl mx-auto px-6 lg:px-12 py-20 lg:py-24"
    >
      <div className="p-8 lg:p-12 rounded-3xl bg-surface-pure shadow-lg border border-border-subtle">
        <div className="max-w-2xl mx-auto text-center mb-10">
          <span className="font-label-sm text-label-sm font-semibold uppercase tracking-wider text-primary">
            Onboarding Application
          </span>
          <h2 className="font-headline-lg text-headline-lg-mobile lg:text-headline-lg text-on-surface font-bold tracking-tight mt-1">
            Become a GONGO Rental Partner
          </h2>
          <p className="font-body-md text-body-md text-text-muted mt-2">
            Have bikes or cars available for rent? Join our marketplace and expand your daily fleet
            utilization.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6" noValidate>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label
                htmlFor="name"
                className="block font-label-sm text-label-sm font-semibold text-on-surface mb-2"
              >
                Full Name *
              </label>
              <input
                id="name"
                type="text"
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g. Rahul Sharma"
                required
                className={`w-full h-12 px-4 rounded-xl bg-surface-container-low text-on-surface font-body-sm text-body-sm focus:outline-none focus:bg-surface-pure focus:ring-2 focus:ring-primary-container transition-all ${
                  validationErrors.name ? 'border border-error' : ''
                }`}
              />
              {validationErrors.name && (
                <p className="text-xs text-error mt-1">{validationErrors.name}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="business"
                className="block font-label-sm text-label-sm font-semibold text-on-surface mb-2"
              >
                Business / Shop Name *
              </label>
              <input
                id="business"
                type="text"
                value={formData.business}
                onChange={handleChange}
                placeholder="e.g. Cityline Wheels & Rentals"
                required
                className={`w-full h-12 px-4 rounded-xl bg-surface-container-low text-on-surface font-body-sm text-body-sm focus:outline-none focus:bg-surface-pure focus:ring-2 focus:ring-primary-container transition-all ${
                  validationErrors.business ? 'border border-error' : ''
                }`}
              />
              {validationErrors.business && (
                <p className="text-xs text-error mt-1">{validationErrors.business}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="phone"
                className="block font-label-sm text-label-sm font-semibold text-on-surface mb-2"
              >
                Mobile Number (+91) *
              </label>
              <input
                id="phone"
                type="tel"
                value={formData.phone}
                onChange={handleChange}
                placeholder="9876543210"
                maxLength={10}
                required
                className={`w-full h-12 px-4 rounded-xl bg-surface-container-low text-on-surface font-body-sm text-body-sm focus:outline-none focus:bg-surface-pure focus:ring-2 focus:ring-primary-container transition-all ${
                  validationErrors.phone ? 'border border-error' : ''
                }`}
              />
              {validationErrors.phone && (
                <p className="text-xs text-error mt-1">{validationErrors.phone}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="email"
                className="block font-label-sm text-label-sm font-semibold text-on-surface mb-2"
              >
                Email Address *
              </label>
              <input
                id="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="partner@domain.com"
                required
                className={`w-full h-12 px-4 rounded-xl bg-surface-container-low text-on-surface font-body-sm text-body-sm focus:outline-none focus:bg-surface-pure focus:ring-2 focus:ring-primary-container transition-all ${
                  validationErrors.email ? 'border border-error' : ''
                }`}
              />
              {validationErrors.email && (
                <p className="text-xs text-error mt-1">{validationErrors.email}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="city"
                className="block font-label-sm text-label-sm font-semibold text-on-surface mb-2"
              >
                Operating City *
              </label>
              <input
                id="city"
                type="text"
                value={formData.city}
                onChange={handleChange}
                placeholder="e.g. Bhopal"
                required
                className={`w-full h-12 px-4 rounded-xl bg-surface-container-low text-on-surface font-body-sm text-body-sm focus:outline-none focus:bg-surface-pure focus:ring-2 focus:ring-primary-container transition-all ${
                  validationErrors.city ? 'border border-error' : ''
                }`}
              />
              {validationErrors.city && (
                <p className="text-xs text-error mt-1">{validationErrors.city}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="fleetSize"
                className="block font-label-sm text-label-sm font-semibold text-on-surface mb-2"
              >
                Number of Vehicles in Fleet
              </label>
              <select
                id="fleetSize"
                value={formData.fleetSize}
                onChange={handleChange}
                className="w-full h-12 px-4 rounded-xl bg-surface-container-low text-on-surface font-body-sm text-body-sm focus:outline-none focus:bg-surface-pure focus:ring-2 focus:ring-primary-container transition-all cursor-pointer"
              >
                {FLEET_SIZE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label
                htmlFor="vehicleCategory"
                className="block font-label-sm text-label-sm font-semibold text-on-surface mb-2"
              >
                Primary Vehicle Category
              </label>
              <select
                id="vehicleCategory"
                value={formData.vehicleCategory}
                onChange={handleChange}
                className="w-full h-12 px-4 rounded-xl bg-surface-container-low text-on-surface font-body-sm text-body-sm focus:outline-none focus:bg-surface-pure focus:ring-2 focus:ring-primary-container transition-all cursor-pointer"
              >
                {PRIMARY_VEHICLE_CATEGORIES.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label
                htmlFor="message"
                className="block font-label-sm text-label-sm font-semibold text-on-surface mb-2"
              >
                Fleet Details &amp; Location Details
              </label>
              <textarea
                id="message"
                rows={3}
                value={formData.message}
                onChange={handleChange}
                placeholder="Briefly specify your main vehicle models, garage address, and any questions..."
                className="w-full p-4 rounded-xl bg-surface-container-low text-on-surface font-body-sm text-body-sm focus:outline-none focus:bg-surface-pure focus:ring-2 focus:ring-primary-container transition-all"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4">
            <p className="font-body-sm text-body-sm text-text-muted flex items-center gap-1.5">
              <span className="material-symbols-outlined text-emerald-600 text-[18px]">
                verified
              </span>
              <span>Shop data protected. Dedicated response within 24 business hours.</span>
            </p>
            <button
              type="submit"
              disabled={submitStatus === 'submitting'}
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-primary-container hover:bg-brand-orange-hover text-on-primary font-label-md text-label-md font-semibold transition-all shadow-md disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
            >
              {submitStatus === 'submitting' ? (
                <>
                  <span className="material-symbols-outlined text-[18px] animate-spin">refresh</span>
                  <span>Submitting...</span>
                </>
              ) : (
                <span>Submit Partner Enquiry</span>
              )}
            </button>
          </div>

          {/* Success Message Banner */}
          {submitStatus === 'success' && (
            <div className="p-4 rounded-xl bg-emerald-50 text-emerald-800 flex items-center gap-3 border border-emerald-200">
              <span className="material-symbols-outlined text-emerald-600 text-[24px]">
                task_alt
              </span>
              <p className="font-label-md text-label-md font-semibold">
                Thank you! Our fleet manager will contact you shortly.
              </p>
            </div>
          )}

          {/* Error Message Banner */}
          {submitStatus === 'error' && (
            <div className="p-4 rounded-xl bg-red-50 text-red-800 flex items-center gap-3 border border-red-200">
              <span className="material-symbols-outlined text-red-600 text-[24px]">
                error
              </span>
              <p className="font-label-md text-label-md font-semibold">
                {errorMessage}
              </p>
            </div>
          )}
        </form>
      </div>
    </section>
  );
}

export default PartnerEnquiryForm;
