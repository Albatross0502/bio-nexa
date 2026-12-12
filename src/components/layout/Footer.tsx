import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ArrowRight, CheckCircle2, ShieldCheck, Mail } from 'lucide-react';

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
    <footer className="bg-slate-900 text-slate-300 pt-16 pb-20 sm:pb-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-slate-800">
          {/* Col 1 & 2: Brand Lockup & Newsletter */}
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
                <span className="text-xl font-bold tracking-tight text-white">BIO-INEXA</span>
                <p className="text-xs font-medium text-teal-400">
                  Connecting Science. Creating Careers.
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              The premier ecosystem connecting students, researchers, and biotech enterprises across India and worldwide. Unifying jobs, research fellowships, CSIR/GATE test prep, verified courses, and PubMed discoveries under one rigorous scientific umbrella.
            </p>

            <div className="pt-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-300 block mb-2">
                Biotech Career & Research Dispatch
              </span>
              {subscribed ? (
                <div className="flex items-center gap-2 text-xs text-emerald-400 bg-emerald-950/40 p-2.5 rounded-lg border border-emerald-800">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>You are subscribed to weekly biotech alerts.</span>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="flex gap-2 max-w-md">
                  <div className="relative flex-1">
                    <label htmlFor="footer-newsletter-email" className="sr-only">
                      Email address for weekly BIO-INEXA biotech alerts
                    </label>
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" aria-hidden="true" />
                    <input
                      id="footer-newsletter-email"
                      type="email"
                      required
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      placeholder="scientist@university.edu"
                      className="w-full bg-slate-800 text-xs text-white placeholder-slate-500 pl-9 pr-3 py-2 rounded-lg border border-slate-700 focus:outline-none focus:border-teal-400"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isSubscribing}
                    className="px-3.5 py-2 text-xs font-semibold text-white bg-[#14A3A0] hover:bg-teal-600 disabled:opacity-50 rounded-lg transition-colors flex items-center gap-1 shrink-0 cursor-pointer"
                  >
                    <span>{isSubscribing ? 'Joining...' : 'Join'}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Col 3: Career Directory & Research */}
          <nav aria-label="Career Directory and Research">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200 mb-3">
              Career Directory
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <a
                  href="/career-directory"
                  onClick={(e) => handleLinkClick(e, '/career-directory')}
                  className="hover:text-teal-400 transition-colors font-semibold text-teal-300"
                >
                  India Biotech Directory
                </a>
              </li>
              <li>
                <a
                  href="/career-explorer"
                  onClick={(e) => handleLinkClick(e, '/career-explorer')}
                  className="hover:text-teal-400 transition-colors"
                >
                  Career Explorer Matcher
                </a>
              </li>
              <li>
                <a
                  href="/career-directory/sectors"
                  onClick={(e) => handleLinkClick(e, '/career-directory/sectors')}
                  className="hover:text-teal-400 transition-colors"
                >
                  16 Biotech Sectors
                </a>
              </li>
              <li>
                <a
                  href="/career-directory/employers"
                  onClick={(e) => handleLinkClick(e, '/career-directory/employers')}
                  className="hover:text-teal-400 transition-colors"
                >
                  Employers &amp; Institutes
                </a>
              </li>
              <li>
                <a
                  href="/career-directory/roles"
                  onClick={(e) => handleLinkClick(e, '/career-directory/roles')}
                  className="hover:text-teal-400 transition-colors"
                >
                  200+ Career Roles
                </a>
              </li>
              <li>
                <a
                  href="/career-directory/salary-guide"
                  onClick={(e) => handleLinkClick(e, '/career-directory/salary-guide')}
                  className="hover:text-teal-400 transition-colors"
                >
                  Indicative Salary Guide
                </a>
              </li>
              <li>
                <a
                  href="/research/India_Biotechnology_Industry_Employment_Research_Master_Directory.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-teal-400 transition-colors"
                >
                  Master Research PDF
                </a>
              </li>
            </ul>
          </nav>

          {/* Col 4: Live Portals & Prep */}
          <nav aria-label="Live portals and exam preparation">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200 mb-3">
              Live Portals &amp; Prep
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <a
                  href="/jobs"
                  onClick={(e) => handleLinkClick(e, '/jobs')}
                  className="hover:text-teal-400 transition-colors"
                >
                  Biotech Jobs (R&amp;D / QC)
                </a>
              </li>
              <li>
                <a
                  href="/live-job-portal"
                  onClick={(e) => handleLinkClick(e, '/live-job-portal')}
                  className="hover:text-teal-400 transition-colors font-semibold text-teal-300"
                >
                  Live Job Portal
                </a>
              </li>
              <li>
                <a
                  href="/opportunities"
                  onClick={(e) => handleLinkClick(e, '/opportunities')}
                  className="hover:text-teal-400 transition-colors"
                >
                  Opportunities Portal (13 Branches)
                </a>
              </li>
              <li>
                <a
                  href="/internships"
                  onClick={(e) => handleLinkClick(e, '/internships')}
                  className="hover:text-teal-400 transition-colors"
                >
                  Internships &amp; Fellowships
                </a>
              </li>
              <li>
                <a
                  href="/scholarships"
                  onClick={(e) => handleLinkClick(e, '/scholarships')}
                  className="hover:text-teal-400 transition-colors font-semibold text-teal-300"
                >
                  Scholarships (India &amp; Abroad)
                </a>
              </li>
              <li>
                <a
                  href="/scholarships/masters-courses"
                  onClick={(e) => handleLinkClick(e, '/scholarships/masters-courses')}
                  className="hover:text-teal-400 transition-colors"
                >
                  Biotech Master&apos;s Abroad
                </a>
              </li>
              <li>
                <a
                  href="/scholarships/guidance"
                  onClick={(e) => handleLinkClick(e, '/scholarships/guidance')}
                  className="hover:text-teal-400 transition-colors"
                >
                  2028 Checklist &amp; Calendar
                </a>
              </li>
              <li>
                <a
                  href="/workshops"
                  onClick={(e) => handleLinkClick(e, '/workshops')}
                  className="hover:text-teal-400 transition-colors"
                >
                  Workshops &amp; Training
                </a>
              </li>
              <li>
                <a
                  href="/courses"
                  onClick={(e) => handleLinkClick(e, '/courses')}
                  className="hover:text-teal-400 transition-colors"
                >
                  Biotech Courses &amp; Guides
                </a>
              </li>
              <li>
                <a
                  href="/exams"
                  onClick={(e) => handleLinkClick(e, '/exams')}
                  className="hover:text-teal-400 transition-colors"
                >
                  CSIR NET &amp; GATE BT
                </a>
              </li>
              <li>
                <a
                  href="/verify-certificate"
                  onClick={(e) => handleLinkClick(e, '/verify-certificate')}
                  className="inline-flex items-center gap-1.5 text-teal-400 hover:text-teal-300 font-semibold"
                >
                  <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Verify Certificate</span>
                </a>
              </li>
            </ul>
          </nav>

          {/* Col 5: Research & Foundation */}
          <nav aria-label="Science, community and support">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200 mb-3">
              Science & Community
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <a
                  href="/research"
                  onClick={(e) => handleLinkClick(e, '/research')}
                  className="hover:text-teal-400 transition-colors"
                >
                  PubMed & Crossref Hub
                </a>
              </li>
              <li>
                <a
                  href="/news"
                  onClick={(e) => handleLinkClick(e, '/news')}
                  className="hover:text-teal-400 transition-colors"
                >
                  Biotech Science News
                </a>
              </li>
              <li>
                <a
                  href="/community"
                  onClick={(e) => handleLinkClick(e, '/community')}
                  className="hover:text-teal-400 transition-colors"
                >
                  Protocol Discussion Forums
                </a>
              </li>
              <li>
                <a
                  href="/about"
                  onClick={(e) => handleLinkClick(e, '/about')}
                  className="hover:text-teal-400 transition-colors"
                >
                  About BIO-INEXA Mission
                </a>
              </li>
              <li>
                <a
                  href="/contact"
                  onClick={(e) => handleLinkClick(e, '/contact')}
                  className="hover:text-teal-400 transition-colors"
                >
                  Contact & Support
                </a>
              </li>
            </ul>
          </nav>
        </div>

        {/* Legal, Compliance & Policy Navigation Strip (Policies A–H) */}
        <div className="pt-8 pb-5 border-b border-slate-800/80 flex flex-col lg:flex-row lg:items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-300 shrink-0">
            <ShieldCheck className="w-4 h-4 text-teal-400" aria-hidden="true" />
            <span>Legal, Privacy &amp; Compliance (India):</span>
          </div>
          <nav aria-label="Legal and compliance policies" className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] text-slate-400">
            <a
              href="/privacy"
              onClick={(e) => handleLinkClick(e, '/privacy')}
              className="hover:text-teal-300 transition-colors"
            >
              Privacy Policy
            </a>
            <a
              href="/terms"
              onClick={(e) => handleLinkClick(e, '/terms')}
              className="hover:text-teal-300 transition-colors"
            >
              Terms &amp; Conditions
            </a>
            <a
              href="/job-disclaimer"
              onClick={(e) => handleLinkClick(e, '/job-disclaimer')}
              className="hover:text-teal-300 transition-colors"
            >
              Job Listing Disclaimer
            </a>
            <a
              href="/external-links"
              onClick={(e) => handleLinkClick(e, '/external-links')}
              className="hover:text-teal-300 transition-colors"
            >
              External Links Disclaimer
            </a>
            <a
              href="/cookies"
              onClick={(e) => handleLinkClick(e, '/cookies')}
              className="hover:text-teal-300 transition-colors"
            >
              Cookies &amp; Tracking
            </a>
            <a
              href="/grievance"
              onClick={(e) => handleLinkClick(e, '/grievance')}
              className="hover:text-teal-300 transition-colors"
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
              className="hover:text-teal-300 transition-colors"
            >
              Content Removal &amp; Correction
            </a>
          </nav>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex flex-wrap items-center gap-4">
            <span className="font-semibold text-slate-400">
              BIOTECHNOLOGY · INTERNSHIP · EDUCATION · CAREERS
            </span>
            <span className="hidden sm:inline">|</span>
            <span>&copy; {new Date().getFullYear()} BIO-INEXA. Informational Discovery Platform.</span>
          </div>
          <div className="flex items-center gap-6">
            <a
              href="/career-directory/sources"
              onClick={(e) => handleLinkClick(e, '/career-directory/sources')}
              className="hover:text-slate-300 transition-colors text-slate-400"
            >
              Research Sources
            </a>
            <button
              type="button"
              onClick={() => {
                sessionStorage.removeItem('bionexa_welcome_entered');
                window.location.search = '?welcome=1';
              }}
              className="hover:text-teal-400 transition-colors text-slate-400 flex items-center gap-1 cursor-pointer"
              title="Return to Welcome Landing Screen"
            >
              <span>Welcome Screen</span>
            </button>
            <a
              href="/admin"
              onClick={(e) => handleLinkClick(e, '/admin')}
              className="hover:text-slate-300 transition-colors text-slate-500"
            >
              Staff Portal
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
