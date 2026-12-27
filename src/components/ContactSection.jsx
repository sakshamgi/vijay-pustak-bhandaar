import { CheckCircle2, Clock, Mail, MapPin, Phone, Send, Store } from 'lucide-react';
import { useState } from 'react';
import { STORE_CONFIG } from '../config/store';
import { useToast } from '../context/ToastContext';
import { submitInquiry } from '../services/inquiryService';

export function ContactSection() {
  const { showToast } = useToast();
  const [form, setForm] = useState({
    name: '',
    contact: '',
    topic: 'Book Availability',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.message.trim()) return;

    setSubmitting(true);
    try {
      const record = await submitInquiry({
        name: form.name.trim(),
        contact: form.contact.trim() || null,
        topic: form.topic,
        message: form.message.trim(),
      });
      setSubmittedRef(record.id);
      setForm({ name: '', contact: '', topic: 'Book Availability', message: '' });
      showToast('Inquiry saved (demo mode)');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="border-t border-surface-border bg-white py-14 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-600">
            Visit or Write to Us
          </p>
          <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-brand-900 sm:text-3xl">
            Contact {STORE_CONFIG.name}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Serving students, schools, and readers in <strong className="font-semibold text-brand-900">{STORE_CONFIG.locationFull}</strong>. Have a book title or bulk stationery list? Send us a request below.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left: Store Location Card */}
          <div className="flex flex-col justify-between overflow-hidden rounded-3xl border border-surface-border bg-surface-canvas lg:col-span-5">
            <div className="relative h-44 overflow-hidden bg-brand-900">
              <img
                src="/images/hero-bookstore.jpg"
                alt="Bookstore interior"
                loading="lazy"
                className="h-full w-full object-cover opacity-55"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-950/90 via-brand-950/40 to-transparent" />
              <div className="absolute bottom-4 left-5 right-5 text-white">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-saffron-400/20 px-2.5 py-0.5 text-[11px] font-semibold text-saffron-400 backdrop-blur-sm">
                  <Store className="h-3.5 w-3.5" />
                  Stationery &amp; Book Shop
                </span>
                <h3 className="mt-1.5 font-display text-xl font-bold">
                  {STORE_CONFIG.name}
                </h3>
                <p className="font-devanagari text-xs text-brand-100">
                  {STORE_CONFIG.nameHindi}
                </p>
              </div>
            </div>

            <div className="space-y-4 p-6">
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Location
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-brand-900">
                    {STORE_CONFIG.locationFull}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Exact street address &amp; landmark to be added in store configuration.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-soft text-slate-500">
                  <Phone className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Phone Number
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-slate-600">
                    {STORE_CONFIG.phone || 'Not listed yet — add verified number in store config'}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-soft text-slate-500">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Email
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-slate-600">
                    {STORE_CONFIG.email || 'Not listed yet — add verified email in store config'}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-soft text-slate-500">
                  <Clock className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Store Hours
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-slate-600">
                    {STORE_CONFIG.openingHours || 'To be confirmed by store owner'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Inquiry / Book Request Form */}
          <div className="rounded-3xl border border-surface-border bg-white p-6 shadow-card sm:p-8 lg:col-span-7">
            <h3 className="font-display text-xl font-bold text-brand-900">
              Request a Book or Send an Inquiry
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Ask about textbook editions, competitive exam stock, or school/office stationery lists.
            </p>

            {submittedRef ? (
              <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
                <h4 className="mt-3 font-display text-lg font-bold text-emerald-950">
                  Inquiry recorded ({submittedRef})
                </h4>
                <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-emerald-800">
                  This message is saved locally in demo mode. Once the Java Spring Boot backend is connected, it will submit directly to <code className="font-mono">POST /api/inquiries</code> and persist in MySQL.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmittedRef(null)}
                  className="mt-5 rounded-xl bg-emerald-700 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-800"
                >
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="inq-name"
                      className="mb-1.5 block text-xs font-semibold text-brand-900"
                    >
                      Your Name *
                    </label>
                    <input
                      id="inq-name"
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                      placeholder="Enter your name"
                      className="w-full rounded-xl border border-surface-border bg-surface-canvas px-4 py-2.5 text-sm text-brand-900 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-100"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="inq-contact"
                      className="mb-1.5 block text-xs font-semibold text-brand-900"
                    >
                      Phone or Email (Optional)
                    </label>
                    <input
                      id="inq-contact"
                      type="text"
                      value={form.contact}
                      onChange={(e) => setForm((p) => ({ ...p, contact: e.target.value }))}
                      placeholder="How to reach you"
                      className="w-full rounded-xl border border-surface-border bg-surface-canvas px-4 py-2.5 text-sm text-brand-900 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-100"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="inq-topic"
                    className="mb-1.5 block text-xs font-semibold text-brand-900"
                  >
                    Inquiry Type
                  </label>
                  <select
                    id="inq-topic"
                    value={form.topic}
                    onChange={(e) => setForm((p) => ({ ...p, topic: e.target.value }))}
                    className="w-full rounded-xl border border-surface-border bg-surface-canvas px-4 py-2.5 text-sm text-brand-900 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-100"
                  >
                    <option>Book Availability</option>
                    <option>School Book Set / Syllabus List</option>
                    <option>Competitive Exam Guide</option>
                    <option>Bulk Stationery / Office Supplies</option>
                    <option>General Question</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="inq-message"
                    className="mb-1.5 block text-xs font-semibold text-brand-900"
                  >
                    Book Titles / Message *
                  </label>
                  <textarea
                    id="inq-message"
                    rows={4}
                    required
                    value={form.message}
                    onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                    placeholder="Share book titles, class/board, medium, or stationery quantities..."
                    className="w-full rounded-xl border border-surface-border bg-surface-canvas px-4 py-2.5 text-sm text-brand-900 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-100"
                  />
                </div>

                <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-[11px] text-slate-400">
                    Frontend demo saves requests locally until Spring Boot API is enabled.
                  </p>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-900 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-800 disabled:opacity-60"
                  >
                    <Send className="h-4 w-4" />
                    {submitting ? 'Sending...' : 'Send Inquiry'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
