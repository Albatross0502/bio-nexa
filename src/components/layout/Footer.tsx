import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ArrowRight, CheckCircle2, ShieldCheck, Mail } from 'lucide-react';
import { PWAInstallButton } from '../pwa/PWAInstallButton';

export const Footer: React.FC = () => {
  const { navigate, subscribeNewsletter } = useApp();
  const [emailInput, setEmailInput] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [isSubscribing, setIsSubscribing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubscribing) return;
    setIsSubscribing(true);
    try {
      const ok = await subscribeNewsletter(emailInput);
      if (ok) {
        setSubscribed(true);
        setEmailInput('');
      }
    } finally {
      setIsSubscribing(false);
    }
  };

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    navigate(path);
  };

  return (
      <footer className="bg-[#071D38] text-slate-300 pt-14 pb-28 sm:pb-12 border-t border-[#12385A]">
      <div className="bio-container">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-[#12385A]">
          {/* Col 1 & 2: Brand Lockup & Existing Newsletter Subscription */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <picture>
                <source srcSet="/assets/img/logo-brand.webp" type="image/webp" />
                <img
                  src="/assets/aistudio/LOGO_2306a641.jpeg"
                  alt="BIO-INEXA — Biotechnology & Life Sciences Portal Logo"
                  width={60}
                  height={40}
                  loading="lazy"
                  decoding="async"
                  className="h-10 w-auto object-contain rounded bg-white p-0.5"
                />
              </picture>
              <div>
                <span className="text-xl font-extrabold tracking-tight text-white">BIO-INEXA</span>
                <p className="text-sm font-semibold text-[#66DCCB]">
                  Connecting Science. Creating Careers.
                </p>
              </div>
            </div>

            <p className="text-base md:text-sm text-slate-300 leading-relaxed max-w-sm">
              Discover. Learn. Research. Grow. BIO-INEXA connects life-science students, researchers, and professionals with verified biotechnology jobs, internships, scholarships, workshops, courses, and Indian career intelligence.
            </p>

            <div className="pt-2">
              <span className="text-sm font-semibold text-white block mb-2">
                Biotech Career &amp; Research Dispatch
              </span>
              {subscribed ? (
                <div className="flex items-center gap-2 text-sm text-[#66DCCB] bg-[#0C292A] p-3 rounded-xl border border-[#18494A] max-w-md">
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>You are subscribed to weekly BIO-INEXA biotech alerts.</span>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2 max-w-md">
                  <div className="relative flex-1">
                    <label htmlFor="footer-newsletter-email" className="sr-only">
                      Email address for weekly BIO-INEXA biotech alerts
                    </label>
                    <Mail
                      className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                    <input
                      id="footer-newsletter-email"
                      type="email"
                      required
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      placeholder="scientist@university.edu"
                      className="w-full min-h-[44px] bg-[#0D2847] text-base md:text-sm text-white placeholder-slate-400 pl-9 pr-3 py-2 rounded-xl border border-[#1E446E] focus:outline-none focus:border-[#66DCCB]"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isSubscribing}
                    className="min-h-[44px] px-4 py-2 text-[15px] md:text-sm font-semibold text-[#071D38] bg-[#26B7A5] hover:bg-[#38C9B7] disabled:opacity-50 rounded-xl transition-colors inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    <span>{isSubscribing ? 'Joining...' : 'Subscribe'}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Col 3: Primary BIO-INEXA Sections (Exact Canonical Order) */}
          <nav aria-label="Opportunities and portals">
            <h4 className="text-sm font-bold tracking-wide text-white mb-3.5">
              Core Sections
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li>
                <a
                  href="/career-explorer"
                  onClick={(e) => handleLinkClick(e, '/career-explorer')}
                  className="hover:text-[#66DCCB] transition-colors font-semibold text-[#66DCCB]"
                >
                  Career Explorer
                </a>
              </li>
              <li>
                <a
                  href="/jobs"
                  onClick={(e) => handleLinkClick(e, '/jobs')}
                  className="hover:text-[#66DCCB] transition-colors"
                >
                  Biotechnology Jobs
                </a>
              </li>
              <li>
                <a
                  href="/internships"
                  onClick={(e) => handleLinkClick(e, '/internships')}
                  className="hover:text-[#66DCCB] transition-colors"
                >
                  Internships
                </a>
              </li>
              <li>
                <a
                  href="/scholarships"
                  onClick={(e) => handleLinkClick(e, '/scholarships')}
                  className="hover:text-[#66DCCB] transition-colors"
                >
                  Scholarships
                </a>
              </li>
              <li>
                <a
                  href="/workshops"
                  onClick={(e) => handleLinkClick(e, '/workshops')}
                  className="hover:text-[#66DCCB] transition-colors"
                >
                  Workshops &amp; Events
                </a>
              </li>
              <li>
                <a
                  href="/courses"
                  onClick={(e) => handleLinkClick(e, '/courses')}
                  className="hover:text-[#66DCCB] transition-colors"
                >
                  Courses
                </a>
              </li>
              <li>
                <a
                  href="/live-job-portal"
                  onClick={(e) => handleLinkClick(e, '/live-job-portal')}
                  className="hover:text-[#66DCCB] transition-colors"
                >
                  Live Job Portal
                </a>
              </li>
              <li>
                <a
                  href="/opportunities"
                  onClick={(e) => handleLinkClick(e, '/opportunities')}
                  className="hover:text-[#66DCCB] transition-colors"
                >
                  All Opportunities (13 Branches)
                </a>
              </li>
            </ul>
          </nav>

          {/* Col 4: Career Directory & Guides */}
          <nav aria-label="Career Directory and Guides">
            <h4 className="text-sm font-bold tracking-wide text-white mb-3.5">
              Companies &amp; Guides
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li>
                <a
                  href="/companies"
                  onClick={(e) => handleLinkClick(e, '/companies')}
                  className="hover:text-[#66DCCB] transition-colors font-semibold text-[#66DCCB]"
                >
                  Companies &amp; Institutes
                </a>
              </li>
              <li>
                <a
                  href="/career-guide"
                  onClick={(e) => handleLinkClick(e, '/career-guide')}
                  className="hover:text-[#66DCCB] transition-colors"
                >
                  Career Guide &amp; CV Prep
                </a>
              </li>
              <li>
                <a
                  href="/salary-guide"
                  onClick={(e) => handleLinkClick(e, '/salary-guide')}
                  className="hover:text-[#66DCCB] transition-colors"
                >
                  Indicative Salary Guide
                </a>
              </li>
              <li>
                <a
                  href="/skills-preparation"
                  onClick={(e) => handleLinkClick(e, '/skills-preparation')}
                  className="hover:text-[#66DCCB] transition-colors"
                >
                  Skills &amp; Preparation
                </a>
              </li>
              <li>
                <a
                  href="/career-directory"
                  onClick={(e) => handleLinkClick(e, '/career-directory')}
                  className="hover:text-[#66DCCB] transition-colors"
                >
                  India Biotech Directory
                </a>
              </li>
              <li>
                <a
                  href="/international-directory"
                  onClick={(e) => handleLinkClick(e, '/international-directory')}
                  className="hover:text-[#66DCCB] transition-colors"
                >
                  International Country Directory
                </a>
              </li>
              <li>
                <a
                  href="/career-directory/sectors"
                  onClick={(e) => handleLinkClick(e, '/career-directory/sectors')}
                  className="hover:text-[#66DCCB] transition-colors"
                >
                  16 Biotech Sectors
                </a>
              </li>
              <li>
                <a
                  href="/career-directory/roles"
                  onClick={(e) => handleLinkClick(e, '/career-directory/roles')}
                  className="hover:text-[#66DCCB] transition-colors"
                >
                  200+ Career Roles
                </a>
              </li>
            </ul>
          </nav>

          {/* Col 5: Resources, Science & About */}
          <nav aria-label="Resources, science and support">
            <h4 className="text-sm font-bold tracking-wide text-white mb-3.5">
              Resources &amp; Research
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li>
                <a
                  href="/resources"
                  onClick={(e) => handleLinkClick(e, '/resources')}
                  className="hover:text-[#66DCCB] transition-colors font-semibold text-[#66DCCB]"
                >
                  Resources, PDFs &amp; Portals
                </a>
              </li>
              <li>
                <a
                  href="/exams"
                  onClick={(e) => handleLinkClick(e, '/exams')}
                  className="hover:text-[#66DCCB] transition-colors"
                >
                  CSIR NET &amp; GATE BT
                </a>
              </li>
              <li>
                <a
                  href="/research"
                  onClick={(e) => handleLinkClick(e, '/research')}
                  className="hover:text-[#66DCCB] transition-colors"
                >
                  PubMed &amp; Crossref Hub
                </a>
              </li>
              <li>
                <a
                  href="/news"
                  onClick={(e) => handleLinkClick(e, '/news')}
                  className="hover:text-[#66DCCB] transition-colors"
                >
                  Biotech Science News
                </a>
              </li>
              <li>
                <a
                  href="/community"
                  onClick={(e) => handleLinkClick(e, '/community')}
                  className="hover:text-[#66DCCB] transition-colors"
                >
                  Protocol Discussion Forums
                </a>
              </li>
              <li>
                <a
                  href="/verify-certificate"
                  onClick={(e) => handleLinkClick(e, '/verify-certificate')}
                  className="inline-flex items-center gap-1.5 text-[#66DCCB] hover:text-white font-semibold transition-colors"
                >
                  <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Verify Certificate</span>
                </a>
              </li>
              <li>
                <a
                  href="/about"
                  onClick={(e) => handleLinkClick(e, '/about')}
                  className="hover:text-[#66DCCB] transition-colors"
                >
                  About BIO-INEXA
                </a>
              </li>
              <li>
                <a
                  href="/contact"
                  onClick={(e) => handleLinkClick(e, '/contact')}
                  className="hover:text-[#66DCCB] transition-colors"
                >
                  Contact &amp; Support
                </a>
              </li>
            </ul>
          </nav>
        </div>

        {/* Legal, Compliance & Policy Navigation Strip */}
        <div className="pt-7 pb-5 border-b border-[#12385A] flex flex-col lg:flex-row lg:items-center justify-between gap-4 text-sm">
          <div className="flex items-center gap-2 text-sm font-semibold text-white shrink-0">
            <ShieldCheck className="w-4 h-4 text-[#66DCCB]" aria-hidden="true" />
            <span>Legal, Privacy &amp; Compliance (India):</span>
          </div>
          <nav
            aria-label="Legal and compliance policies"
            className="flex flex-wrap items-center gap-x-5 gap-y-2.5 text-sm text-slate-300"
          >
            <a
              href="/privacy"
              onClick={(e) => handleLinkClick(e, '/privacy')}
              className="hover:text-[#66DCCB] transition-colors"
            >
              Privacy Policy
            </a>
            <a
              href="/terms"
              onClick={(e) => handleLinkClick(e, '/terms')}
              className="hover:text-[#66DCCB] transition-colors"
            >
              Terms &amp; Conditions
            </a>
            <a
              href="/job-disclaimer"
              onClick={(e) => handleLinkClick(e, '/job-disclaimer')}
              className="hover:text-[#66DCCB] transition-colors"
            >
              Job Listing Disclaimer
            </a>
            <a
              href="/external-links"
              onClick={(e) => handleLinkClick(e, '/external-links')}
              className="hover:text-[#66DCCB] transition-colors"
            >
              External Links Disclaimer
            </a>
            <a
              href="/cookies"
              onClick={(e) => handleLinkClick(e, '/cookies')}
              className="hover:text-[#66DCCB] transition-colors"
            >
              Cookies &amp; Tracking
            </a>
            <a
              href="/grievance"
              onClick={(e) => handleLinkClick(e, '/grievance')}
              className="hover:text-[#66DCCB] transition-colors"
            >
              Grievance &amp; Contact
            </a>
            <a
              href="/report-job"
              onClick={(e) => handleLinkClick(e, '/report-job')}
              className="hover:text-rose-300 transition-colors"
            >
              Report a Listing
            </a>
            <a
              href="/content-removal"
              onClick={(e) => handleLinkClick(e, '/content-removal')}
              className="hover:text-[#66DCCB] transition-colors"
            >
              Content Removal &amp; Correction
            </a>
          </nav>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-sm md:text-xs text-slate-400">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5 text-center md:text-left">
            <span className="font-semibold text-slate-300">
              BIOTECHNOLOGY · INTERNSHIP · EDUCATION · CAREERS
            </span>
            <span className="hidden sm:inline" aria-hidden="true">|</span>
            <span>&copy; {new Date().getFullYear()} BIO-INEXA. Informational Discovery Platform.</span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-5">
            <PWAInstallButton variant="footer" />
            <a
              href="/career-directory/sources"
              onClick={(e) => handleLinkClick(e, '/career-directory/sources')}
              className="hover:text-[#66DCCB] transition-colors text-slate-300"
            >
              Research Sources
            </a>
            <button
              type="button"
              onClick={() => {
                sessionStorage.removeItem('bionexa_welcome_entered');
                window.location.search = '?welcome=1';
              }}
              className="hover:text-[#66DCCB] transition-colors text-slate-300 cursor-pointer"
              title="Return to Welcome Landing Screen"
            >
              Welcome Screen
            </button>
            <a
              href="/admin"
              onClick={(e) => handleLinkClick(e, '/admin')}
              className="hover:text-white transition-colors text-slate-400"
            >
              Staff Portal
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
