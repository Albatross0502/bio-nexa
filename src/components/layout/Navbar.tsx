import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Search,
  Moon,
  Sun,
  Menu,
  X,
  ChevronDown,
  UserCheck,
  Shield,
  Building2,
  LogIn,
  UserPlus,
  LogOut,
  CheckCircle2,
  AlertCircle,
  GraduationCap,
} from 'lucide-react';
import { PWAInstallButton } from '../pwa/PWAInstallButton';
import {
  isExploreMenuActive,
  isPrimaryNavItemActive,
  isSecondaryNavItemActive,
} from '../../utils/navigationStructure';

interface NavGroup {
  heading: string;
  items: { label: string; path: string }[];
}

export const Navbar: React.FC = () => {
  const {
    currentPath,
    navigate,
    setIsSearchOpen,
    studentUser,
    isStudentAuthenticated,
    logoutStudent,
    companyUser,
    isCompanyAuthenticated,
    logoutCompany,
    darkMode,
    toggleDarkMode,
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountDropdownOpen, setAccountDropdownOpen] = useState(false);
  const [moreDropdownOpen, setMoreDropdownOpen] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement>(null);
  const moreMenuRef = useRef<HTMLDivElement>(null);
  const moreButtonRef = useRef<HTMLButtonElement>(null);
  const accountButtonRef = useRef<HTMLButtonElement>(null);
  const mobileToggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!accountDropdownOpen && !mobileMenuOpen && !moreDropdownOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (moreDropdownOpen) {
          setMoreDropdownOpen(false);
          moreButtonRef.current?.focus();
        }
        if (accountDropdownOpen) {
          setAccountDropdownOpen(false);
          accountButtonRef.current?.focus();
        }
        if (mobileMenuOpen) {
          setMobileMenuOpen(false);
          mobileToggleRef.current?.focus();
        }
      }
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (
        accountDropdownOpen &&
        accountMenuRef.current &&
        !accountMenuRef.current.contains(e.target as Node)
      ) {
        setAccountDropdownOpen(false);
      }
      if (
        moreDropdownOpen &&
        moreMenuRef.current &&
        !moreMenuRef.current.contains(e.target as Node)
      ) {
        setMoreDropdownOpen(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [accountDropdownOpen, moreDropdownOpen, mobileMenuOpen]);

  // Primary Desktop Bar (clean, single-row, zero crowding at 1024px)
  const primaryNavLinks = [
    { label: 'Career Explorer', path: '/career-explorer' },
    { label: 'Biotechnology Jobs', path: '/jobs' },
    { label: 'Internships', path: '/internships' },
    { label: 'Scholarships', path: '/scholarships' },
    { label: 'Workshops', path: '/workshops', xlSuffix: ' & Events' },
    { label: 'Courses', path: '/courses' },
  ];

  // Organized Secondary & Platform Section Groups — surfaces all 9 core sections + supporting tools cleanly
  const moreNavGroups: NavGroup[] = [
    {
      heading: 'Platform Guides & Core Sections',
      items: [
        { label: 'Home', path: '/' },
        { label: 'Companies & Institutes (301)', path: '/companies' },
        { label: 'Career Guide & CV Prep', path: '/career-guide' },
        { label: 'Indicative Salary Guide', path: '/salary-guide' },
        { label: 'Skills & Preparation', path: '/skills-preparation' },
        { label: 'Resources, PDFs & Portals', path: '/resources' },
      ],
    },
    {
      heading: 'India Career Directory',
      items: [
        { label: 'Directory Overview', path: '/career-directory' },
        { label: '16 Biotech Sectors', path: '/career-directory/sectors' },
        { label: '200+ Career Roles', path: '/career-directory/roles' },
        { label: 'Indian Hubs & Locations', path: '/career-directory/locations' },
        { label: 'Degree Qualifications Map', path: '/career-directory/qualifications' },
      ],
    },
    {
      heading: 'Opportunities & Study Abroad',
      items: [
        { label: 'All Opportunities (13 Branches)', path: '/opportunities' },
        { label: 'International Country Directory (15)', path: '/international-directory' },
        { label: 'Live Job Portal', path: '/live-job-portal' },
        { label: 'Biotech Master’s Courses Abroad', path: '/scholarships/masters-courses' },
        { label: '2028 Checklist & Calendar', path: '/scholarships/guidance' },
        { label: 'CSIR NET & GATE Exams', path: '/exams' },
      ],
    },
    {
      heading: 'Research, Community & About',
      items: [
        { label: 'PubMed & Research Hub', path: '/research' },
        { label: 'Community Forum', path: '/community' },
        { label: 'Biotech News', path: '/news' },
        { label: 'Verify Certificate', path: '/verify-certificate' },
        { label: 'About BIO-INEXA', path: '/about' },
        { label: 'Contact', path: '/contact' },
      ],
    },
  ];

  const primaryPaths = primaryNavLinks.map((item) => item.path);
  const explorePaths = moreNavGroups.flatMap((group) => group.items.map((item) => item.path));
  const isExploreActive = isExploreMenuActive(currentPath, primaryPaths, explorePaths);

  const handleNavClick = (path: string) => {
    navigate(path);
    setMobileMenuOpen(false);
    setAccountDropdownOpen(false);
    setMoreDropdownOpen(false);
  };

  const handleSignOut = async () => {
    setAccountDropdownOpen(false);
    setMobileMenuOpen(false);
    await logoutStudent();
    navigate('/');
  };

  const handleCompanySignOut = async () => {
    setAccountDropdownOpen(false);
    setMobileMenuOpen(false);
    await logoutCompany();
    navigate('/');
  };

  const studentInitials = studentUser?.fullName
    ? studentUser.fullName
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() || '')
        .join('')
    : 'ST';

  const companyInitials = companyUser?.organizationName
    ? companyUser.organizationName
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() || '')
        .join('')
    : 'CO';

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 dark:bg-[#07111F]/95 backdrop-blur-md border-b border-[#E3EAF1] dark:border-[#1E334D] transition-colors">
      <div className="bio-container">
        <div className="flex items-center justify-between gap-1.5 sm:gap-3 h-15 sm:h-16">
          {/* Zone 1: Brand Identity */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('/');
            }}
            className="flex items-center gap-2 sm:gap-2.5 whitespace-nowrap shrink-0 group focus:outline-none min-w-0"
            aria-label="BIO-INEXA Home"
          >
            <picture>
              <source srcSet="/assets/img/logo-brand.webp" type="image/webp" />
              <img
                src="/assets/aistudio/LOGO_2306a641.jpeg"
                alt="BIO-INEXA Logo"
                width={48}
                height={32}
                decoding="async"
                className="h-6 sm:h-8 w-auto object-contain rounded-xs shrink-0"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
            </picture>
            <span className="text-[15px] sm:text-lg font-extrabold tracking-tight text-[#071D38] dark:text-white">
              BIO-INEXA
            </span>
          </a>

          {/* Zone 2: Clean Single-Line Primary Navigation + Grouped More Menu */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-2 xl:gap-5 2xl:gap-6 lg:text-xs xl:text-[13.5px] font-medium text-[#13243B] dark:text-slate-200 min-w-0"
          >
            {primaryNavLinks.map((item) => {
              const isActive = isPrimaryNavItemActive(currentPath, item.path);
              return (
                <a
                  key={item.path}
                  href={item.path}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(item.path);
                  }}
                  className={`relative py-1.5 whitespace-nowrap shrink-0 transition-colors ${
                    isActive
                      ? 'text-[#0F7A6E] dark:text-[#66DCCB] font-semibold'
                      : 'text-[#13243B] dark:text-slate-200 hover:text-[#0F7A6E] dark:hover:text-[#66DCCB]'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.xlSuffix && <span className="hidden 2xl:inline">{item.xlSuffix}</span>}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#26B7A5] rounded-full" />
                  )}
                </a>
              );
            })}

            <div className="relative" ref={moreMenuRef}>
              <button
                ref={moreButtonRef}
                type="button"
                onClick={() => setMoreDropdownOpen((v) => !v)}
                aria-haspopup="menu"
                aria-expanded={moreDropdownOpen}
                className={`relative inline-flex items-center gap-1 py-1.5 lg:text-xs xl:text-[13.5px] whitespace-nowrap cursor-pointer transition-colors ${
                  isExploreActive
                    ? 'text-[#0F7A6E] dark:text-[#66DCCB] font-semibold'
                    : 'font-medium text-[#5A6B82] dark:text-slate-300 hover:text-[#071D38] dark:hover:text-white'
                }`}
              >
                <span>Explore</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-150 ${
                    moreDropdownOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
                {isExploreActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#26B7A5] rounded-full" />
                )}
              </button>
              {moreDropdownOpen && (
                <div
                  role="menu"
                  aria-label="Explore more BIO-INEXA sections"
                  className="absolute right-0 mt-2.5 w-[520px] max-w-[90vw] bg-white dark:bg-[#0D1B2E] rounded-2xl shadow-xl border border-[#E3EAF1] dark:border-[#1E334D] p-3.5 z-50 max-h-[80vh] overflow-y-auto grid grid-cols-2 gap-x-4 gap-y-3"
                >
                  {moreNavGroups.map((group) => (
                    <div key={group.heading} className="space-y-0.5">
                      <div className="px-2.5 py-1 text-[11px] font-bold tracking-wide text-[#5A6B82] dark:text-slate-400">
                        {group.heading}
                      </div>
                      {group.items.map((item) => {
                        const isItemActive = isSecondaryNavItemActive(currentPath, item.path);
                        return (
                          <a
                            key={item.path}
                            href={item.path}
                            role="menuitem"
                            aria-current={isItemActive ? 'page' : undefined}
                            onClick={(e) => {
                              e.preventDefault();
                              handleNavClick(item.path);
                            }}
                            className={`block px-2.5 py-1.5 rounded-lg text-xs transition-colors ${
                              isItemActive
                                ? 'bg-[#EBF9F5] dark:bg-[#0C292A] text-[#071D38] dark:text-[#66DCCB] font-semibold'
                                : 'font-medium text-[#13243B] dark:text-slate-200 hover:bg-[#F7FAFD] dark:hover:bg-[#12243B] hover:text-[#0F7A6E] dark:hover:text-[#66DCCB]'
                            }`}
                          >
                            {item.label}
                          </a>
                        );
                      })}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </nav>

          {/* Zone 3: Global Search, Theme Toggle & Authentic Account Menu */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              className="flex items-center justify-center gap-1.5 min-h-[38px] min-w-[38px] sm:min-h-[40px] sm:min-w-[40px] px-2 sm:px-2.5 lg:px-2 xl:px-2.5 py-1.5 text-sm lg:text-xs font-medium text-[#13243B] dark:text-slate-200 bg-[#F7FAFD] dark:bg-[#0D1B2E] border border-[#E3EAF1] dark:border-[#1E334D] rounded-xl hover:border-[#26B7A5] transition-colors whitespace-nowrap cursor-pointer"
              title="Global Search (Ctrl+K)"
              aria-label="Global Search"
            >
              <Search className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-[#5A6B82] dark:text-slate-400" aria-hidden="true" />
              <span className="hidden sm:inline lg:hidden xl:inline">Search</span>
              <kbd className="hidden 2xl:inline-block text-[10px] font-mono bg-white dark:bg-[#12243B] text-[#5A6B82] dark:text-slate-400 px-1.5 py-0.5 rounded border border-[#E3EAF1] dark:border-[#243B57]">
                ⌘K
              </kbd>
            </button>

            <PWAInstallButton variant="navbar" />

            <button
              type="button"
              onClick={toggleDarkMode}
              className="inline-flex items-center justify-center min-h-[38px] min-w-[38px] sm:min-h-[40px] sm:min-w-[40px] p-1.5 text-[#5A6B82] hover:text-[#071D38] dark:text-slate-300 dark:hover:text-white rounded-xl hover:bg-[#F7FAFD] dark:hover:bg-[#12243B] transition-colors cursor-pointer"
              title="Toggle theme"
              aria-label={darkMode ? 'Switch to light theme' : 'Switch to dark theme'}
              aria-pressed={darkMode}
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-400" aria-hidden="true" /> : <Moon className="w-4 h-4" aria-hidden="true" />}
            </button>

            <div className="relative" ref={accountMenuRef}>
              {isStudentAuthenticated && studentUser ? (
                <button
                  ref={accountButtonRef}
                  type="button"
                  onClick={() => setAccountDropdownOpen(!accountDropdownOpen)}
                  aria-label="Student account menu"
                  aria-haspopup="menu"
                  aria-expanded={accountDropdownOpen}
                  className="flex items-center gap-1.5 min-h-[38px] sm:min-h-[40px] px-2 sm:px-2.5 py-1.5 text-sm lg:text-xs font-semibold text-[#071D38] dark:text-slate-100 bg-[#EBF9F5] dark:bg-[#0C292A] hover:bg-[#daf4ec] dark:hover:bg-[#123c3d] rounded-xl border border-[#C5ECE2] dark:border-[#18494A] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span data-bio-avatar="true" className="w-5 h-5 rounded-md bg-[#071D38] text-white text-[10px] font-bold flex items-center justify-center">
                    {studentInitials}
                  </span>
                  <span className="hidden md:inline max-w-[110px] truncate">{studentUser.fullName}</span>
                  <ChevronDown className="w-3 h-3 text-[#5A6B82] dark:text-slate-400" aria-hidden="true" />
                </button>
              ) : isCompanyAuthenticated && companyUser ? (
                <button
                  ref={accountButtonRef}
                  type="button"
                  onClick={() => setAccountDropdownOpen(!accountDropdownOpen)}
                  aria-label="Employer account menu"
                  aria-haspopup="menu"
                  aria-expanded={accountDropdownOpen}
                  className="flex items-center gap-1.5 min-h-[38px] sm:min-h-[40px] px-2 sm:px-2.5 py-1.5 text-sm lg:text-xs font-semibold text-[#071D38] dark:text-slate-100 bg-[#EDF6FF] dark:bg-[#0F233D] hover:bg-[#dfeeff] dark:hover:bg-[#163154] rounded-xl border border-[#CFE5FC] dark:border-[#1D3E66] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span data-bio-avatar="true" className="w-5 h-5 rounded-md bg-[#071D38] text-white text-[10px] font-bold flex items-center justify-center">
                    {companyInitials}
                  </span>
                  <span className="hidden md:inline max-w-[120px] truncate">{companyUser.organizationName}</span>
                  <ChevronDown className="w-3 h-3 text-[#5A6B82] dark:text-slate-400" aria-hidden="true" />
                </button>
              ) : (
                <button
                  ref={accountButtonRef}
                  type="button"
                  onClick={() => setAccountDropdownOpen(!accountDropdownOpen)}
                  aria-label="Account sign in and portals menu"
                  aria-haspopup="menu"
                  aria-expanded={accountDropdownOpen}
                  className="flex items-center justify-center gap-1 sm:gap-1.5 min-h-[38px] sm:min-h-[40px] px-2 sm:px-3 lg:px-2.5 xl:px-3.5 py-1.5 text-sm lg:text-xs font-semibold text-white bg-[#071D38] hover:bg-[#12385A] dark:bg-[#0F7A6E] dark:hover:bg-[#0C655B] rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5 text-[#66DCCB] dark:text-white" aria-hidden="true" />
                  <span className="hidden sm:inline">Sign In</span>
                  <ChevronDown className="w-3 h-3 text-slate-300" aria-hidden="true" />
                </button>
              )}

              {accountDropdownOpen && (
                <div
                  role="menu"
                  aria-label="Account and portal links"
                  className="absolute right-0 mt-2.5 w-64 bg-white dark:bg-[#0D1B2E] rounded-2xl shadow-xl border border-[#E3EAF1] dark:border-[#1E334D] py-1.5 z-50"
                >
                  {isStudentAuthenticated && studentUser ? (
                    <>
                      <div className="px-3.5 py-2.5 border-b border-[#E3EAF1] dark:border-[#1E334D] space-y-1">
                        <p className="text-xs font-bold text-[#13243B] dark:text-slate-100 truncate">
                          {studentUser.fullName}
                        </p>
                        <p className="text-[11px] text-[#5A6B82] dark:text-slate-400 truncate">
                          {studentUser.email}
                        </p>
                        <div className="pt-0.5">
                          {studentUser.emailVerified ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#0F6C61] dark:text-[#66DCCB] bg-[#EBF9F5] dark:bg-[#0C292A] px-1.5 py-0.5 rounded">
                              <CheckCircle2 className="w-3 h-3" /> Email Verified
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 px-1.5 py-0.5 rounded">
                              <AlertCircle className="w-3 h-3" /> Verification Pending
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="py-1">
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => handleNavClick('/dashboard-student')}
                          className="w-full flex items-center gap-2 px-3.5 py-2 text-xs text-left text-[#13243B] dark:text-slate-200 hover:bg-[#F7FAFD] dark:hover:bg-[#12243B] cursor-pointer"
                        >
                          <GraduationCap className="w-3.5 h-3.5 text-[#0F7A6E]" aria-hidden="true" />
                          <span>Student Dashboard</span>
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => handleNavClick('/dashboard-student?tab=security')}
                          className="w-full flex items-center gap-2 px-3.5 py-2 text-xs text-left text-[#13243B] dark:text-slate-200 hover:bg-[#F7FAFD] dark:hover:bg-[#12243B] cursor-pointer"
                        >
                          <UserCheck className="w-3.5 h-3.5 text-[#071D38] dark:text-sky-400" aria-hidden="true" />
                          <span>Profile &amp; Account Security</span>
                        </button>
                      </div>

                      <div className="border-t border-[#E3EAF1] dark:border-[#1E334D] pt-1 mt-1">
                        <button
                          type="button"
                          role="menuitem"
                          onClick={handleSignOut}
                          className="w-full flex items-center gap-2 px-3.5 py-2 text-xs text-left text-[#BE123C] dark:text-rose-400 font-semibold hover:bg-[#FFF1F2] dark:hover:bg-rose-950/40 cursor-pointer"
                        >
                          <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </>
                  ) : isCompanyAuthenticated && companyUser ? (
                    <>
                      <div className="px-3.5 py-2.5 border-b border-[#E3EAF1] dark:border-[#1E334D] space-y-1">
                        <p className="text-xs font-bold text-[#13243B] dark:text-slate-100 truncate">
                          {companyUser.organizationName}
                        </p>
                        <p className="text-[11px] text-[#5A6B82] dark:text-slate-400 truncate">
                          {companyUser.email}
                        </p>
                        <div className="pt-0.5 flex flex-wrap gap-1">
                          {companyUser.verificationStatus === 'verified' ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#0F6C61] dark:text-[#66DCCB] bg-[#EBF9F5] dark:bg-[#0C292A] px-1.5 py-0.5 rounded">
                              <CheckCircle2 className="w-3 h-3" aria-hidden="true" /> Verified Employer
                            </span>
                          ) : companyUser.verificationStatus === 'pending_review' ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-sky-800 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/60 px-1.5 py-0.5 rounded">
                              <AlertCircle className="w-3 h-3" aria-hidden="true" /> Under Review
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 px-1.5 py-0.5 rounded">
                              <AlertCircle className="w-3 h-3" aria-hidden="true" /> Unverified Employer
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="py-1">
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => handleNavClick('/dashboard-company')}
                          className="w-full flex items-center gap-2 px-3.5 py-2 text-xs text-left text-[#13243B] dark:text-slate-200 hover:bg-[#F7FAFD] dark:hover:bg-[#12243B] cursor-pointer"
                        >
                          <Building2 className="w-3.5 h-3.5 text-[#12385A] dark:text-sky-400" aria-hidden="true" />
                          <span>Employer Dashboard</span>
                        </button>
                      </div>

                      <div className="border-t border-[#E3EAF1] dark:border-[#1E334D] pt-1 mt-1">
                        <button
                          type="button"
                          role="menuitem"
                          onClick={handleCompanySignOut}
                          className="w-full flex items-center gap-2 px-3.5 py-2 text-xs text-left text-[#BE123C] dark:text-rose-400 font-semibold hover:bg-[#FFF1F2] dark:hover:bg-rose-950/40 cursor-pointer"
                        >
                          <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Sign Out Employer</span>
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="px-3.5 py-2 border-b border-[#E3EAF1] dark:border-[#1E334D]">
                        <p className="text-[11px] font-bold text-[#5A6B82] dark:text-slate-400">
                          Student Account
                        </p>
                      </div>
                      <div className="py-1">
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => handleNavClick('/student/login')}
                          className="w-full flex items-center gap-2 px-3.5 py-2 text-xs text-left text-[#13243B] dark:text-slate-200 font-semibold hover:bg-[#F7FAFD] dark:hover:bg-[#12243B] cursor-pointer"
                        >
                          <LogIn className="w-3.5 h-3.5 text-[#0F7A6E]" aria-hidden="true" />
                          <span>Student Sign In</span>
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => handleNavClick('/student/register')}
                          className="w-full flex items-center gap-2 px-3.5 py-2 text-xs text-left text-[#13243B] dark:text-slate-300 hover:bg-[#F7FAFD] dark:hover:bg-[#12243B] cursor-pointer"
                        >
                          <UserPlus className="w-3.5 h-3.5 text-[#071D38] dark:text-sky-400" aria-hidden="true" />
                          <span>Create Student Account</span>
                        </button>
                      </div>

                      <div className="border-t border-[#E3EAF1] dark:border-[#1E334D] pt-1 mt-1">
                        <div className="px-3.5 py-1 text-[11px] font-bold text-[#5A6B82] dark:text-slate-400">
                          Employer &amp; Institutional Portals
                        </div>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => handleNavClick('/company/login')}
                          className="w-full flex items-center gap-2 px-3.5 py-2 text-xs text-left text-[#13243B] dark:text-slate-200 font-semibold hover:bg-[#F7FAFD] dark:hover:bg-[#12243B] cursor-pointer"
                        >
                          <Building2 className="w-3.5 h-3.5 text-[#12385A] dark:text-sky-400" aria-hidden="true" />
                          <span>Employer Sign In</span>
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => handleNavClick('/company/register')}
                          className="w-full flex items-center gap-2 px-3.5 py-2 text-xs text-left text-[#13243B] dark:text-slate-300 hover:bg-[#F7FAFD] dark:hover:bg-[#12243B] cursor-pointer"
                        >
                          <UserPlus className="w-3.5 h-3.5 text-[#0F7A6E]" aria-hidden="true" />
                          <span>Register Organization</span>
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => handleNavClick('/admin')}
                          className="w-full flex items-center gap-2 px-3.5 py-2 text-xs text-left text-[#5A6B82] dark:text-slate-300 hover:bg-[#F7FAFD] dark:hover:bg-[#12243B] cursor-pointer"
                        >
                          <Shield className="w-3.5 h-3.5 text-[#BE123C]" aria-hidden="true" />
                          <span>Admin Console</span>
                        </button>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Mobile menu toggle */}
            <button
              ref={mobileToggleRef}
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden inline-flex items-center justify-center min-h-[38px] min-w-[38px] sm:min-h-[40px] sm:min-w-[40px] p-1.5 text-[#13243B] dark:text-slate-200 hover:bg-[#F7FAFD] dark:hover:bg-[#12243B] rounded-xl cursor-pointer"
              aria-label={mobileMenuOpen ? 'Close mobile navigation' : 'Open mobile navigation'}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-drawer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
            </button>
          </div>
        </div>
      </div>

      {/* Organised Mobile Drawer */}
      {mobileMenuOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile navigation"
          className="lg:hidden border-t border-[#E3EAF1] dark:border-[#1E334D] bg-white dark:bg-[#07111F] px-4 pt-3.5 pb-6 max-h-[82vh] overflow-y-auto space-y-4"
        >
          <PWAInstallButton variant="drawer" onActionStart={() => setMobileMenuOpen(false)} />

          <div>
            <p className="px-3 pb-2 text-sm font-bold text-[#5A6B82] dark:text-slate-400">
              Primary Categories
            </p>
            <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-2">
              {primaryNavLinks.map((item) => {
                const isActive = isPrimaryNavItemActive(currentPath, item.path);
                return (
                  <a
                    key={item.path}
                    href={item.path}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavClick(item.path);
                    }}
                    className={`flex items-center min-h-[46px] px-3.5 py-2.5 rounded-xl text-[15px] font-semibold border transition-colors ${
                      isActive
                        ? 'bg-[#EBF9F5] dark:bg-[#0C292A] border-[#C5ECE2] dark:border-[#18494A] text-[#071D38] dark:text-[#66DCCB]'
                        : 'bg-[#F7FAFD] dark:bg-[#0D1B2E] border-[#E3EAF1] dark:border-[#1E334D] text-[#13243B] dark:text-slate-200'
                    }`}
                  >
                    {item.xlSuffix ? `${item.label}${item.xlSuffix}` : item.label}
                  </a>
                );
              })}
            </div>
          </div>

          {moreNavGroups.map((group) => (
            <div key={group.heading} className="pt-2.5 border-t border-[#E3EAF1] dark:border-[#1E334D]">
              <p className="px-3 pb-1.5 text-sm font-bold text-[#5A6B82] dark:text-slate-400">
                {group.heading}
              </p>
              <div className="space-y-1">
                {group.items.map((item) => {
                  const isActive = isSecondaryNavItemActive(currentPath, item.path);
                  return (
                    <a
                      key={item.path}
                      href={item.path}
                      aria-current={isActive ? 'page' : undefined}
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavClick(item.path);
                      }}
                      className={`flex items-center min-h-[44px] px-3.5 py-2 rounded-xl text-[15px] font-medium ${
                        isActive
                          ? 'bg-[#EBF9F5] dark:bg-[#0C292A] text-[#071D38] dark:text-[#66DCCB] font-semibold'
                          : 'text-[#13243B] dark:text-slate-300 hover:bg-[#F7FAFD] dark:hover:bg-[#12243B]'
                      }`}
                    >
                      {item.label}
                    </a>
                  );
                })}
              </div>
            </div>
          ))}

          <div className="pt-3 border-t border-[#E3EAF1] dark:border-[#1E334D] flex flex-col gap-1.5">
            {isStudentAuthenticated && studentUser ? (
              <>
                <button
                  type="button"
                  onClick={() => handleNavClick('/dashboard-student')}
                  className="text-left min-h-[44px] px-3 py-2 text-[15px] font-semibold text-[#071D38] dark:text-sky-300"
                >
                  Student Dashboard ({studentUser.fullName})
                </button>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="text-left min-h-[44px] px-3 py-2 text-[15px] font-semibold text-[#BE123C] dark:text-rose-400"
                >
                  Sign Out
                </button>
              </>
            ) : isCompanyAuthenticated && companyUser ? (
              <>
                <button
                  type="button"
                  onClick={() => handleNavClick('/dashboard-company')}
                  className="text-left min-h-[44px] px-3 py-2 text-[15px] font-semibold text-[#071D38] dark:text-sky-300"
                >
                  Employer Portal ({companyUser.organizationName})
                </button>
                <button
                  type="button"
                  onClick={handleCompanySignOut}
                  className="text-left min-h-[44px] px-3 py-2 text-[15px] font-semibold text-[#BE123C] dark:text-rose-400"
                >
                  Sign Out Employer
                </button>
              </>
            ) : (
              <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleNavClick('/student/login')}
                  className="min-h-[44px] px-3 py-2.5 rounded-xl bg-[#071D38] text-white text-[15px] font-semibold text-center"
                >
                  Student Sign In
                </button>
                <button
                  type="button"
                  onClick={() => handleNavClick('/student/register')}
                  className="min-h-[44px] px-3 py-2.5 rounded-xl bg-[#0F7A6E] text-white text-[15px] font-semibold text-center"
                >
                  Create Account
                </button>
                <button
                  type="button"
                  onClick={() => handleNavClick('/company/login')}
                  className="min-h-[44px] px-3 py-2.5 rounded-xl border border-[#CBD8E4] dark:border-[#2B4566] text-[#13243B] dark:text-slate-200 text-[15px] font-semibold text-center"
                >
                  Employer Sign In
                </button>
                <button
                  type="button"
                  onClick={() => handleNavClick('/company/register')}
                  className="min-h-[44px] px-3 py-2.5 rounded-xl border border-[#CBD8E4] dark:border-[#2B4566] text-[#13243B] dark:text-slate-200 text-[15px] font-semibold text-center"
                >
                  Register Org
                </button>
              </div>
            )}
          </div>
        </nav>
      )}
    </header>
  );
};
