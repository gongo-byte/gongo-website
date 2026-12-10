import { useState } from 'react';
import {
  FRANCHISE_OPPORTUNITIES,
  INVESTMENT_CAPACITIES,
  MOBILITY_EXPERIENCES,
} from '../../constants/landingConfig';
import { landingService } from '../../services/landing.service';

export function FranchiseSection() {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    city: '',
    investment: '25-50',
    experience: 'none',
    message: '',
  });

  const [validationErrors, setValidationErrors] = useState({});
  const [submitStatus, setSubmitStatus] = useState('idle'); // 'idle' | 'submitting' | 'success' | 'error'
  const [errorMessage, setErrorMessage] = useState('');

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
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
    if (!formData.name.trim()) errors.name = 'Full Name is required';
    const cleanPhone = formData.phone.trim();
    if (!cleanPhone || !/^[6-9]\d{9}$/.test(cleanPhone)) {
      errors.phone = 'Please enter a valid 10-digit Indian mobile number';
    }
    const cleanEmail = formData.email.trim();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      errors.email = 'Please enter a valid email address';
    }
    if (!formData.city.trim()) errors.city = 'Target City / State is required';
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
      await landingService.submitFranchiseApplication(formData);
      setSubmitStatus('success');
      setFormData({
        name: '',
        phone: '',
        email: '',
        city: '',
        investment: '25-50',
        experience: 'none',
        message: '',
      });
      setValidationErrors({});
    } catch (err) {
      setSubmitStatus('error');
      setErrorMessage(
        err.message || 'Unable to submit franchise application right now. Please email franchise@gongo.in.'
      );
    }
  };

  return (
    <section id="franchise" className="w-full bg-surface-container-low py-20 lg:py-24">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Franchise Details Left */}
          <div className="lg:col-span-5 flex flex-col space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-orange-subtle text-primary font-label-sm text-label-sm font-semibold w-fit">
              City Territory Opportunities
            </div>

            <h2 className="font-headline-lg text-headline-lg-mobile lg:text-headline-lg text-on-surface font-bold tracking-tight">
              Bring GONGO to Your City
            </h2>

            <p className="font-body-md text-body-md text-text-muted leading-relaxed">
              Lead the urban mobility transformation in your region. Become a GONGO Master
              Franchise Partner and establish the central marketplace hub for bikes and cars in your
              territory.
            </p>

            <div className="space-y-4 pt-2">
              {FRANCHISE_OPPORTUNITIES.map((opp, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-surface-pure shadow-sm flex items-start gap-4 border border-border-subtle"
                >
                  <div className="w-9 h-9 rounded-lg bg-surface-container flex items-center justify-center text-primary-container shrink-0">
                    <span className="material-symbols-outlined text-[20px]">{opp.icon}</span>
                  </div>
                  <div>
                    <h4 className="font-label-md text-label-md font-bold text-on-surface">
                      {opp.title}
                    </h4>
                    <p className="text-xs text-text-muted mt-0.5">{opp.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Franchise Form Right */}
          <div className="lg:col-span-7">
            <div className="p-8 lg:p-10 rounded-3xl bg-surface-pure shadow-md border border-border-subtle">
              <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface mb-1">
                Franchise Application
              </h3>
              <p className="font-body-sm text-body-sm text-text-muted mb-6">
                Complete your territory expansion enquiry to receive the confidential investment
                brochure.
              </p>

              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="franchise-name"
                      className="block font-label-sm text-label-sm font-semibold text-on-surface mb-1.5"
                    >
                      Full Name *
                    </label>
                    <input
                      id="name"
                      type="text"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Your name"
                      required
                      className={`w-full h-11 px-3.5 rounded-xl bg-surface-container-low text-on-surface font-body-sm text-body-sm focus:outline-none focus:bg-surface-pure focus:ring-2 focus:ring-primary-container transition-all ${
                        validationErrors.name ? 'border border-error' : ''
                      }`}
                    />
                    {validationErrors.name && (
                      <p className="text-xs text-error mt-1">{validationErrors.name}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="franchise-phone"
                      className="block font-label-sm text-label-sm font-semibold text-on-surface mb-1.5"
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
                      className={`w-full h-11 px-3.5 rounded-xl bg-surface-container-low text-on-surface font-body-sm text-body-sm focus:outline-none focus:bg-surface-pure focus:ring-2 focus:ring-primary-container transition-all ${
                        validationErrors.phone ? 'border border-error' : ''
                      }`}
                    />
                    {validationErrors.phone && (
                      <p className="text-xs text-error mt-1">{validationErrors.phone}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="franchise-email"
                      className="block font-label-sm text-label-sm font-semibold text-on-surface mb-1.5"
                    >
                      Email *
                    </label>
                    <input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="investor@domain.com"
                      required
                      className={`w-full h-11 px-3.5 rounded-xl bg-surface-container-low text-on-surface font-body-sm text-body-sm focus:outline-none focus:bg-surface-pure focus:ring-2 focus:ring-primary-container transition-all ${
                        validationErrors.email ? 'border border-error' : ''
                      }`}
                    />
                    {validationErrors.email && (
                      <p className="text-xs text-error mt-1">{validationErrors.email}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="franchise-city"
                      className="block font-label-sm text-label-sm font-semibold text-on-surface mb-1.5"
                    >
                      Target City / State *
                    </label>
                    <input
                      id="city"
                      type="text"
                      value={formData.city}
                      onChange={handleChange}
                      placeholder="e.g. Udaipur, Rajasthan"
                      required
                      className={`w-full h-11 px-3.5 rounded-xl bg-surface-container-low text-on-surface font-body-sm text-body-sm focus:outline-none focus:bg-surface-pure focus:ring-2 focus:ring-primary-container transition-all ${
                        validationErrors.city ? 'border border-error' : ''
                      }`}
                    />
                    {validationErrors.city && (
                      <p className="text-xs text-error mt-1">{validationErrors.city}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="investment"
                      className="block font-label-sm text-label-sm font-semibold text-on-surface mb-1.5"
                    >
                      Investment Capacity
                    </label>
                    <select
                      id="investment"
                      value={formData.investment}
                      onChange={handleChange}
                      className="w-full h-11 px-3.5 rounded-xl bg-surface-container-low text-on-surface font-body-sm text-body-sm focus:outline-none focus:bg-surface-pure focus:ring-2 focus:ring-primary-container transition-all cursor-pointer"
                    >
                      {INVESTMENT_CAPACITIES.map((cap) => (
                        <option key={cap.value} value={cap.value}>
                          {cap.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="experience"
                      className="block font-label-sm text-label-sm font-semibold text-on-surface mb-1.5"
                    >
                      Automotive / Mobility Experience
                    </label>
                    <select
                      id="experience"
                      value={formData.experience}
                      onChange={handleChange}
                      className="w-full h-11 px-3.5 rounded-xl bg-surface-container-low text-on-surface font-body-sm text-body-sm focus:outline-none focus:bg-surface-pure focus:ring-2 focus:ring-primary-container transition-all cursor-pointer"
                    >
                      {MOBILITY_EXPERIENCES.map((exp) => (
                        <option key={exp.value} value={exp.value}>
                          {exp.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="franchise-message"
                    className="block font-label-sm text-label-sm font-semibold text-on-surface mb-1.5"
                  >
                    Business Background &amp; Goals
                  </label>
                  <textarea
                    id="message"
                    rows={2}
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Tell us briefly about your current operations and timeline for launch..."
                    className="w-full p-3.5 rounded-xl bg-surface-container-low text-on-surface font-body-sm text-body-sm focus:outline-none focus:bg-surface-pure focus:ring-2 focus:ring-primary-container transition-all"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitStatus === 'submitting'}
                  className="w-full h-12 rounded-xl bg-on-surface hover:bg-black text-inverse-on-surface font-label-md text-label-md font-semibold transition-all shadow-md mt-2 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {submitStatus === 'submitting' ? (
                    <>
                      <span className="material-symbols-outlined text-[18px] animate-spin">
                        refresh
                      </span>
                      <span>Submitting...</span>
                    </>
                  ) : (
                    <span>Apply for Franchise</span>
                  )}
                </button>

                {submitStatus === 'success' && (
                  <div className="p-4 rounded-xl bg-emerald-50 text-emerald-800 flex items-center gap-3 border border-emerald-200">
                    <span className="material-symbols-outlined text-emerald-600 text-[24px]">
                      verified
                    </span>
                    <p className="font-label-md text-label-md font-semibold">
                      Application Received. Our team will review your details and contact you soon.
                    </p>
                  </div>
                )}

                {submitStatus === 'error' && (
                  <div className="p-4 rounded-xl bg-red-50 text-red-800 flex items-center gap-3 border border-red-200">
                    <span className="material-symbols-outlined text-red-600 text-[24px]">
                      error
                    </span>
                    <p className="font-label-md text-label-md font-semibold">{errorMessage}</p>
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default FranchiseSection;
