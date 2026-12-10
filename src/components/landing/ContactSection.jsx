import { useState } from 'react';
import { CONTACT_INFO, CONTACT_TOPICS } from '../../constants/landingConfig';
import { landingService } from '../../services/landing.service';

export function ContactSection() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    topic: 'booking',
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
    if (!formData.name.trim()) errors.name = 'Your Name is required';
    const cleanEmail = formData.email.trim();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      errors.email = 'Please enter a valid email address';
    }
    if (!formData.message.trim()) errors.message = 'Message is required';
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
      await landingService.submitContactEnquiry(formData);
      setSubmitStatus('success');
      setFormData({
        name: '',
        email: '',
        phone: '',
        topic: 'booking',
        message: '',
      });
      setValidationErrors({});
    } catch (err) {
      setSubmitStatus('error');
      setErrorMessage(
        err.message || `Unable to deliver message right now. Please email ${CONTACT_INFO.email} directly.`
      );
    }
  };

  return (
    <section id="contact" className="w-full bg-surface-container-low py-20 lg:py-24">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <div className="text-center max-w-xl mx-auto mb-14">
          <h2 className="font-headline-lg text-headline-lg-mobile lg:text-headline-lg text-on-surface font-bold tracking-tight">
            Let&apos;s Connect
          </h2>
          <p className="font-body-md text-body-md text-text-muted mt-2">
            Have questions about rentals, fleet listing, or regional partnerships? Our headquarters
            team is here to assist.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left Side: Headquarters Details & Map */}
          <div className="lg:col-span-5 p-8 rounded-3xl bg-surface-pure shadow-sm flex flex-col justify-between space-y-6 border border-border-subtle">
            <div>
              <span className="font-label-sm text-label-sm font-semibold uppercase tracking-wider text-primary">
                Headquarters
              </span>
              <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface mt-1">
                {CONTACT_INFO.company}
              </h3>

              <div className="mt-6 space-y-4">
                <div className="flex items-start gap-3">
                  <span className="material-symbols-outlined text-primary-container text-[22px] shrink-0 mt-0.5">
                    pin_drop
                  </span>
                  <div>
                    <p className="font-body-sm text-body-sm font-semibold text-on-surface">
                      Registered Office
                    </p>
                    <p className="font-body-sm text-body-sm text-text-muted">
                      {CONTACT_INFO.address}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="material-symbols-outlined text-primary-container text-[22px] shrink-0 mt-0.5">
                    call
                  </span>
                  <div>
                    <p className="font-body-sm text-body-sm font-semibold text-on-surface">
                      Direct Phone Line
                    </p>
                    <a
                      href={`tel:${CONTACT_INFO.phoneRaw}`}
                      className="font-body-sm text-body-sm text-text-muted font-medium hover:text-on-surface transition-colors inline-block"
                    >
                      {CONTACT_INFO.phone}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="material-symbols-outlined text-primary-container text-[22px] shrink-0 mt-0.5">
                    mail
                  </span>
                  <div>
                    <p className="font-body-sm text-body-sm font-semibold text-on-surface">
                      Email Support
                    </p>
                    <a
                      href={`mailto:${CONTACT_INFO.email}`}
                      className="font-body-sm text-body-sm text-text-muted font-medium hover:text-on-surface transition-colors inline-block"
                    >
                      {CONTACT_INFO.email}
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Office Location Map */}
            <div className="w-full h-44 rounded-2xl overflow-hidden shadow-inner relative bg-surface-container border border-border-subtle">
              <iframe
                title="GONGO Bhopal HQ Office Location"
                src={`https://maps.google.com/maps?q=${CONTACT_INFO.mapCoordinates || '23.2569959,77.4293446'}&t=&z=16&ie=UTF8&iwloc=&output=embed`}
                className="w-full h-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>

            <a
              href={CONTACT_INFO.directionsUrl || 'https://www.google.com/maps/dir/?api=1&destination=23.2569959,77.4293446'}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full h-12 rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface font-label-md text-label-md font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">directions</span>
              <span>Get Directions</span>
            </a>
          </div>

          {/* Right Side: Clean Contact Enquiry Form */}
          <div className="lg:col-span-7 p-8 lg:p-10 rounded-3xl bg-surface-pure shadow-sm flex flex-col justify-between border border-border-subtle">
            <div>
              <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface mb-1">
                Send a Message
              </h3>
              <p className="font-body-sm text-body-sm text-text-muted mb-6">
                Fill in your inquiry and our support concierge will get back to you within 2 hours.
              </p>

              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block font-label-sm text-label-sm font-semibold text-on-surface mb-1.5"
                  >
                    Your Name *
                  </label>
                  <input
                    id="name"
                    type="text"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g. Priyanshu Patidar"
                    required
                    className={`w-full h-11 px-4 rounded-xl bg-surface-container-low text-on-surface font-body-sm text-body-sm focus:outline-none focus:bg-surface-pure focus:ring-2 focus:ring-primary-container transition-all ${
                      validationErrors.name ? 'border border-error' : ''
                    }`}
                  />
                  {validationErrors.name && (
                    <p className="text-xs text-error mt-1">{validationErrors.name}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block font-label-sm text-label-sm font-semibold text-on-surface mb-1.5"
                    >
                      Email Address *
                    </label>
                    <input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="you@domain.com"
                      required
                      className={`w-full h-11 px-4 rounded-xl bg-surface-container-low text-on-surface font-body-sm text-body-sm focus:outline-none focus:bg-surface-pure focus:ring-2 focus:ring-primary-container transition-all ${
                        validationErrors.email ? 'border border-error' : ''
                      }`}
                    />
                    {validationErrors.email && (
                      <p className="text-xs text-error mt-1">{validationErrors.email}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-phone"
                      className="block font-label-sm text-label-sm font-semibold text-on-surface mb-1.5"
                    >
                      Phone Number
                    </label>
                    <input
                      id="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="+91 90000 00000"
                      className="w-full h-11 px-4 rounded-xl bg-surface-container-low text-on-surface font-body-sm text-body-sm focus:outline-none focus:bg-surface-pure focus:ring-2 focus:ring-primary-container transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-topic"
                    className="block font-label-sm text-label-sm font-semibold text-on-surface mb-1.5"
                  >
                    Topic
                  </label>
                  <select
                    id="topic"
                    value={formData.topic}
                    onChange={handleChange}
                    className="w-full h-11 px-4 rounded-xl bg-surface-container-low text-on-surface font-body-sm text-body-sm focus:outline-none focus:bg-surface-pure focus:ring-2 focus:ring-primary-container transition-all cursor-pointer"
                  >
                    {CONTACT_TOPICS.map((topic) => (
                      <option key={topic.value} value={topic.value}>
                        {topic.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block font-label-sm text-label-sm font-semibold text-on-surface mb-1.5"
                  >
                    Message *
                  </label>
                  <textarea
                    id="message"
                    rows={4}
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="How can we assist you today?"
                    required
                    className={`w-full p-4 rounded-xl bg-surface-container-low text-on-surface font-body-sm text-body-sm focus:outline-none focus:bg-surface-pure focus:ring-2 focus:ring-primary-container transition-all ${
                      validationErrors.message ? 'border border-error' : ''
                    }`}
                  />
                  {validationErrors.message && (
                    <p className="text-xs text-error mt-1">{validationErrors.message}</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={submitStatus === 'submitting'}
                  className="w-full h-12 rounded-xl bg-primary-container hover:bg-brand-orange-hover text-on-primary font-label-md text-label-md font-semibold transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {submitStatus === 'submitting' ? (
                    <>
                      <span className="material-symbols-outlined text-[18px] animate-spin">
                        refresh
                      </span>
                      <span>Sending...</span>
                    </>
                  ) : (
                    <span>Send Message</span>
                  )}
                </button>

                {submitStatus === 'success' && (
                  <div className="p-4 rounded-xl bg-emerald-50 text-emerald-800 flex items-center gap-3 border border-emerald-200">
                    <span className="material-symbols-outlined text-emerald-600 text-[24px]">
                      send
                    </span>
                    <p className="font-label-md text-label-md font-semibold">
                      Message delivered. We will respond promptly!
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

export default ContactSection;
