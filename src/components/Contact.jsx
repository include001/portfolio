import { useRef, useState } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import {
  Mail,
  Send,
  Copy,
  Check,
  AlertCircle,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';
import { GitHubIcon, LinkedInIcon, InstagramIcon } from './SocialIcons';
import { usePortfolio } from '../context/PortfolioContext';
import { apiRequest } from '../lib/api';
import SectionHeading from './SectionHeading';

const initialForm = {
  name: '',
  email: '',
  subject: '',
  message: '',
};

export default function Contact() {
  const { profile, apiConnected } = usePortfolio();
  const sectionRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const orbTopY = useTransform(scrollYProgress, [0, 1], [40, -50]);
  const orbBottomY = useTransform(scrollYProgress, [0, 1], [-30, 45]);

  const validate = () => {
    const nextErrors = {};
    if (!form.name.trim() || form.name.trim().length < 2) {
      nextErrors.name = 'Please enter your name (at least 2 characters).';
    }
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!form.subject.trim() || form.subject.trim().length < 3) {
      nextErrors.subject = 'Please add a short subject.';
    }
    if (!form.message.trim() || form.message.trim().length < 10) {
      nextErrors.message = 'Please write a message of at least 10 characters.';
    }
    return nextErrors;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const buildMailtoHref = () => {
    const subj = encodeURIComponent(form.subject.trim() || 'Portfolio Inquiry');
    const body = encodeURIComponent(
      `Hi Raj,\n\n${form.message.trim()}\n\nBest regards,\n${form.name.trim()} (${form.email.trim()})`
    );
    return `mailto:${profile.email}?subject=${subj}&body=${body}`;
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setStatus({
        type: 'error',
        message: `Could not access clipboard. Please email ${profile.email} directly.`,
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setStatus({
        type: 'error',
        message: 'Please fix the highlighted fields before continuing.',
      });
      return;
    }

    setSubmitting(true);
    setStatus(null);

    try {
      const result = await apiRequest('/api/contact', {
        method: 'POST',
        body: {
          name: form.name.trim(),
          email: form.email.trim(),
          subject: form.subject.trim(),
          message: form.message.trim(),
        },
      });
      setStatus({
        type: 'success',
        message: result.message || 'Thank you! Your message has been sent successfully.',
      });
      setForm(initialForm);
    } catch (err) {
      setStatus({
        type: 'error',
        message:
          err.status === 400
            ? err.message
            : `Unable to reach the contact API right now. You can send directly via your email client below (${profile.email}).`,
        showMailto: err.status !== 400 || !apiConnected,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      ref={sectionRef}
      id="contact"
      className="perspective-1200 relative overflow-hidden py-24 sm:py-32"
    >
      {/* Subtle floating depth background elements */}
      <motion.div
        style={shouldReduceMotion ? undefined : { y: orbTopY }}
        className="pointer-events-none absolute -top-12 right-[12%] hidden h-64 w-64 rounded-full border border-sky-400/15 bg-blue-600/10 blur-3xl md:block"
        aria-hidden="true"
      />
      <motion.div
        style={shouldReduceMotion ? undefined : { y: orbBottomY }}
        className="pointer-events-none absolute bottom-10 left-[8%] hidden h-56 w-56 rounded-full border border-violet-400/15 bg-violet-600/10 blur-3xl md:block"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          eyebrow="Get In Touch"
          title="Have an Idea? Let's Build Something Great."
          description="Open to Web Development internships, entry-level roles, and collaborative projects."
        />

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left: Direct Channels */}
          <motion.div
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 26, rotateX: 6 }}
            whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
            viewport={{ once: true, amount: 0.05 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            style={shouldReduceMotion ? undefined : { transformPerspective: 1100 }}
            className="flex flex-col gap-5 lg:col-span-5"
          >
            <div className="glass-panel rounded-3xl p-6 sm:p-8">
              <h3 className="font-display text-xl font-bold text-white">
                Direct Channels
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                Prefer direct outreach? Email is always active, or connect via GitHub and LinkedIn.
              </p>

              <div className="mt-6 space-y-3.5">
                {/* Email Card */}
                <div className="rounded-2xl border border-white/10 bg-[#0b0e18]/80 p-4">
                  <div className="flex items-center justify-between gap-2.5">
                    <a
                      href={`mailto:${profile.email}`}
                      className="flex min-w-0 flex-1 items-center gap-3 text-xs font-medium text-slate-200 hover:text-sky-300 sm:text-sm"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-blue-500/30 bg-blue-500/10 text-sky-400">
                        <Mail className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <span className="block font-mono text-[11px] uppercase tracking-wider text-slate-400">
                          Email
                        </span>
                        <span className="block truncate">{profile.email}</span>
                      </div>
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      aria-label="Copy email address"
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 font-mono text-xs text-slate-300 transition-colors hover:border-sky-400/40 hover:text-white"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                          <span className="text-emerald-300">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* GitHub */}
                {profile.github && (
                  <a
                    href={profile.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#0b0e18]/80 p-4 transition-colors hover:border-blue-400/40"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-200">
                        <GitHubIcon className="h-4 w-4" />
                      </span>
                      <div>
                        <span className="block font-mono text-[11px] uppercase tracking-wider text-slate-400">
                          GitHub
                        </span>
                        <span className="text-sm font-medium text-slate-200">
                          {profile.github.replace(/^https?:\/\/(www\.)?/i, '')}
                        </span>
                      </div>
                    </div>
                    <ExternalLink className="h-4 w-4 text-slate-500" />
                  </a>
                )}

                {/* LinkedIn */}
                {profile.linkedin && (
                  <a
                    href={profile.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#0b0e18]/80 p-4 transition-colors hover:border-violet-400/40"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-violet-500/30 bg-violet-500/10 text-violet-300">
                        <LinkedInIcon className="h-4 w-4" />
                      </span>
                      <div>
                        <span className="block font-mono text-[11px] uppercase tracking-wider text-slate-400">
                          LinkedIn
                        </span>
                        <span className="text-sm font-medium text-slate-200">
                          {profile.linkedin.replace(/^https?:\/\/(www\.)?linkedin\.com\/in\//i, '')}
                        </span>
                      </div>
                    </div>
                    <ExternalLink className="h-4 w-4 text-slate-500" />
                  </a>
                )}

                {/* Instagram */}
                {profile.instagram && (
                  <a
                    href={profile.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#0b0e18]/80 p-4 transition-colors hover:border-sky-400/40"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-sky-500/30 bg-sky-500/10 text-sky-300">
                        <InstagramIcon className="h-4 w-4" />
                      </span>
                      <div>
                        <span className="block font-mono text-[11px] uppercase tracking-wider text-slate-400">
                          Instagram
                        </span>
                        <span className="text-sm font-medium text-slate-200">
                          @{profile.instagram.replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/\/+$/, '')}
                        </span>
                      </div>
                    </div>
                    <ExternalLink className="h-4 w-4 text-slate-500" />
                  </a>
                )}
              </div>
            </div>
          </motion.div>

          {/* Right: Validated Contact Form */}
          <motion.div
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 26, rotateX: 6 }}
            whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
            viewport={{ once: true, amount: 0.05 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            style={shouldReduceMotion ? undefined : { transformPerspective: 1100 }}
            className="glass-panel rounded-3xl p-6 sm:p-8 lg:col-span-7"
          >
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="mb-2 block font-mono text-xs uppercase tracking-wider text-slate-300"
                  >
                    Name
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Your name"
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? 'error-name' : undefined}
                    className={`w-full rounded-xl border bg-[#070911]/90 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none ${
                      errors.name
                        ? 'border-rose-500/70 focus:border-rose-400'
                        : 'border-white/10 focus:border-sky-400/60'
                    }`}
                  />
                  {errors.name && (
                    <p id="error-name" role="alert" className="mt-1.5 text-xs text-rose-400">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="mb-2 block font-mono text-xs uppercase tracking-wider text-slate-300"
                  >
                    Email
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'error-email' : undefined}
                    className={`w-full rounded-xl border bg-[#070911]/90 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none ${
                      errors.email
                        ? 'border-rose-500/70 focus:border-rose-400'
                        : 'border-white/10 focus:border-sky-400/60'
                    }`}
                  />
                  {errors.email && (
                    <p id="error-email" role="alert" className="mt-1.5 text-xs text-rose-400">
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-subject"
                  className="mb-2 block font-mono text-xs uppercase tracking-wider text-slate-300"
                >
                  Subject
                </label>
                <input
                  id="contact-subject"
                  name="subject"
                  type="text"
                  value={form.subject}
                  onChange={handleChange}
                  placeholder="Internship opportunity, collaboration, or project inquiry"
                  aria-invalid={Boolean(errors.subject)}
                  aria-describedby={errors.subject ? 'error-subject' : undefined}
                  className={`w-full rounded-xl border bg-[#070911]/90 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none ${
                    errors.subject
                      ? 'border-rose-500/70 focus:border-rose-400'
                      : 'border-white/10 focus:border-sky-400/60'
                  }`}
                />
                {errors.subject && (
                  <p id="error-subject" role="alert" className="mt-1.5 text-xs text-rose-400">
                    {errors.subject}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="mb-2 block font-mono text-xs uppercase tracking-wider text-slate-300"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={4}
                  value={form.message}
                  onChange={handleChange}
                  placeholder="Tell me about your project or opportunity..."
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={errors.message ? 'error-message' : undefined}
                  className={`w-full resize-y rounded-xl border bg-[#070911]/90 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none ${
                    errors.message
                      ? 'border-rose-500/70 focus:border-rose-400'
                      : 'border-white/10 focus:border-sky-400/60'
                  }`}
                />
                {errors.message && (
                  <p id="error-message" role="alert" className="mt-1.5 text-xs text-rose-400">
                    {errors.message}
                  </p>
                )}
              </div>

              {/* Feedback Banner */}
              {status && (
                <div
                  role="status"
                  className={`rounded-2xl border p-4 text-xs leading-relaxed ${
                    status.type === 'success'
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                      : 'border-rose-500/40 bg-rose-500/10 text-rose-200'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    {status.type === 'success' ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    ) : (
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                    )}
                    <div className="space-y-2">
                      <p>{status.message}</p>
                      {status.showMailto && (
                        <a
                          href={buildMailtoHref()}
                          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2 font-semibold text-white transition-opacity hover:opacity-95"
                        >
                          <Mail className="h-3.5 w-3.5" />
                          <span>Send via Email App</span>
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-blue-600 via-blue-500 to-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-[0_10px_30px_-10px_rgba(59,130,246,0.65)] transition-all hover:-translate-y-0.5 disabled:opacity-60"
                >
                  <Send className="h-4 w-4" />
                  <span>{submitting ? 'Sending...' : 'Send Message'}</span>
                </button>

                <a
                  href={`mailto:${profile.email}`}
                  className="font-mono text-xs text-slate-400 underline-offset-4 hover:text-sky-300 hover:underline"
                >
                  Or email directly &rarr;
                </a>
              </div>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
