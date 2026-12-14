import React from 'react';
import {
  X,
  Building2,
  MapPin,
  Briefcase,
  Calendar,
  ExternalLink,
  Share2,
  CheckCircle2,
  GraduationCap,
  Sparkles,
  Award,
  Video,
  ShieldCheck,
  Info,
  BookOpen,
  ChevronRight,
  Bookmark,
} from 'lucide-react';
import { Opportunity } from '../../types/opportunity';
import { EDUCATIONAL_BRANCHES } from '../../config/branches';
import { getDaysUntilDeadline } from '../../services/opportunities/expiryManager';
import { isOpportunityTruthfullyActionable } from '../../services/opportunities/opportunityFilter';
import {
  describeDeadlineStatus,
  describeVerificationTrust,
  extractDisplayDomain,
  getOpportunityNextSteps,
  hasMeaningfulValue,
  OpportunityJourneyType,
} from '../../services/opportunities/opportunityJourneyHelpers';
import { useApp } from '../../context/AppContext';
import { Badge, Button, NoticeBanner } from '../ui';

interface OpportunityDetailModalProps {
  opportunity: Opportunity | null;
  onClose: () => void;
  onBookmarkToggle?: (id: string) => void;
  isBookmarked?: boolean;
}

export const OpportunityDetailModal: React.FC<OpportunityDetailModalProps> = ({
  opportunity,
  onClose,
  onBookmarkToggle,
  isBookmarked = false,
}) => {
  const { navigate, isStudentAuthenticated } = useApp();
  const [copied, setCopied] = React.useState(false);

  React.useEffect(() => {
    if (!opportunity) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [opportunity, onClose]);

  if (!opportunity) return null;

  const daysLeft = getDaysUntilDeadline(opportunity.deadline);
  const actionState = isOpportunityTruthfullyActionable(opportunity);
  const isExpired = actionState.statusLabel === 'Expired';
  const isClosed = actionState.statusLabel === 'Closed';
  const isUnavailable = !actionState.actionable;
  const destinationDomain = extractDisplayDomain(opportunity.applicationUrl);

  const compensationDisplay = (() => {
    if (hasMeaningfulValue(opportunity.salaryOrStipend)) {
      return opportunity.salaryOrStipend!;
    }
    if (!opportunity.compensation) return null;
    const { amount, currency = '₹', period = 'month', isDisclosed } = opportunity.compensation;
    if (!isDisclosed || !amount || amount === '0') return null;
    return `${currency}${amount}${period ? ` / ${period}` : ''}`;
  })();

  const deadlineDisplay = (() => {
    if (!hasMeaningfulValue(opportunity.deadline)) return null;
    try {
      const d = new Date(opportunity.deadline!);
      if (isNaN(d.getTime())) return opportunity.deadline!;
      return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
    } catch {
      return opportunity.deadline!;
    }
  })();

  const deadlineInfo = describeDeadlineStatus({
    deadline: deadlineDisplay,
    isExpired,
    isClosed,
    daysLeft,
  });

  const isThirdPartyCourse =
    opportunity.type === 'course' && opportunity.courseDetails?.providerType !== 'bionexa';

  const trustInfo = describeVerificationTrust({
    status: isExpired
      ? 'Expired'
      : isClosed
      ? 'Closed'
      : opportunity.isVerified
      ? 'Verified'
      : 'Pending Verification',
    isThirdParty: isThirdPartyCourse || opportunity.type !== 'job',
    isExpired: isExpired || isClosed,
    providerName: opportunity.source?.name || opportunity.sourceName || opportunity.organization,
  });

  const journeyType: OpportunityJourneyType =
    opportunity.type === 'internship'
      ? 'internship'
      : opportunity.type === 'workshop'
      ? 'workshop'
      : opportunity.type === 'course'
      ? 'course'
      : 'job';

  const nextSteps = getOpportunityNextSteps({
    type: journeyType,
    isActionable: actionState.actionable && Boolean(opportunity.applicationUrl),
    isExpired: isExpired || isClosed,
    destinationDomain,
    isThirdParty: isThirdPartyCourse,
    isAuthenticated: isStudentAuthenticated,
  });

  const handleCopyLink = () => {
    const url = opportunity.applicationUrl || window.location.href;
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const quickMetrics = [
    compensationDisplay
      ? { label: 'Compensation', value: compensationDisplay, tone: 'accent' as const }
      : null,
    hasMeaningfulValue(opportunity.experience)
      ? { label: 'Experience', value: opportunity.experience!, tone: 'default' as const }
      : null,
    {
      label: 'Deadline',
      value: deadlineDisplay || 'Check Official Portal',
      tone: isExpired || isClosed ? ('danger' as const) : ('default' as const),
    },
    {
      label: 'Status',
      value: deadlineInfo.label,
      tone: isExpired || isClosed ? ('danger' as const) : ('accent' as const),
    },
  ].filter(Boolean) as Array<{
    label: string;
    value: string;
    tone: 'default' | 'accent' | 'danger';
  }>;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#071D38]/65 backdrop-blur-xs overflow-y-auto animate-fade-in"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={opportunity.title}
        className="relative w-full max-w-3xl max-h-[90vh] bg-white dark:bg-[#0D1B2E] rounded-2xl border border-[#E3EAF1] dark:border-[#1E334D] shadow-2xl overflow-y-auto flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div className="sticky top-0 z-10 bg-white/95 dark:bg-[#0D1B2E]/95 backdrop-blur-md px-5 sm:px-6 py-4 border-b border-[#E3EAF1] dark:border-[#1E334D] flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="info">{opportunity.type.replace('_', ' ')}</Badge>
            <Badge variant={trustInfo.badgeVariant}>{trustInfo.label}</Badge>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleCopyLink}
              className="p-2 text-[#5A6B82] hover:text-[#071D38] dark:hover:text-white rounded-xl hover:bg-[#F0F6FA] dark:hover:bg-[#12243B] transition-colors cursor-pointer"
              title="Copy link"
              aria-label="Copy opportunity link"
            >
              <Share2 className="w-4 h-4" />
            </button>
            {copied && (
              <span className="text-xs font-semibold text-[#0F7A6E] dark:text-[#66DCCB]">Copied</span>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-2 text-[#5A6B82] hover:text-[#071D38] dark:hover:text-white rounded-xl hover:bg-[#F0F6FA] dark:hover:bg-[#12243B] transition-colors cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-7 space-y-6">
          {opportunity.duplicateOf && (
            <NoticeBanner tone="warning" title="De-duplicated Listing">
              A similar vacancy was detected across multiple sources. Redundant copies are consolidated automatically.
            </NoticeBanner>
          )}

          {isUnavailable && (
            <NoticeBanner
              tone="warning"
              title={
                isExpired
                  ? 'Applications Closed — Deadline Passed'
                  : isClosed
                  ? 'Registration Closed'
                  : 'Application Destination Unavailable'
              }
            >
              {deadlineInfo.detail} Direct apply links are disabled so visitors are not sent to inactive forms.
            </NoticeBanner>
          )}

          {/* Title & Organization */}
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#071D38] dark:text-white leading-snug">
              {opportunity.title}
            </h2>
            <div className="flex flex-wrap items-center gap-y-1.5 gap-x-4 mt-2 text-[#47586E] dark:text-slate-300">
              <div className="flex items-center gap-1.5 font-semibold text-sm sm:text-base text-[#071D38] dark:text-slate-100">
                <Building2 className="w-4 h-4 text-[#0F7A6E] shrink-0" aria-hidden="true" />
                <span>{opportunity.organization}</span>
              </div>
              {hasMeaningfulValue(opportunity.location) && (
                <div className="flex items-center gap-1.5 text-sm text-[#5A6B82] dark:text-slate-400">
                  <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>
                    {opportunity.location}
                    {opportunity.workMode ? ` (${opportunity.workMode})` : ''}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Quick Metrics Bar (omits empty/not-disclosed fields) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 bg-[#F7FAFD] dark:bg-[#12243B] rounded-xl border border-[#E3EAF1] dark:border-[#1E334D]">
            {quickMetrics.map((metric) => (
              <div key={metric.label}>
                <span className="text-[11px] font-medium text-[#5A6B82] dark:text-slate-400 block">
                  {metric.label}
                </span>
                <span
                  className={`text-sm font-bold block mt-0.5 ${
                    metric.tone === 'danger'
                      ? 'text-[#BE123C] dark:text-rose-400'
                      : metric.tone === 'accent'
                      ? 'bio-mono text-[#0F7A6E] dark:text-[#66DCCB]'
                      : 'text-[#071D38] dark:text-white'
                  }`}
                >
                  {metric.value}
                </span>
              </div>
            ))}
          </div>

          {/* Workshop Details (if applicable) */}
          {opportunity.type === 'workshop' && opportunity.workshopDetails && (
            <div className="p-4 sm:p-5 bg-[#F7FAFD] dark:bg-[#12243B] border border-[#E3EAF1] dark:border-[#1E334D] rounded-xl space-y-3">
              <h3 className="text-sm font-bold text-[#071D38] dark:text-white flex items-center gap-2">
                <Award className="w-4 h-4 text-[#0F7A6E]" aria-hidden="true" />
                <span>Workshop &amp; Training Details</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                {opportunity.workshopDetails.mode && (
                  <div className="p-3 bg-white dark:bg-[#0D1B2E] rounded-xl border border-[#E3EAF1] dark:border-[#1E334D]">
                    <span className="text-[#5A6B82] block font-medium">Delivery Mode</span>
                    <span className="font-bold text-[#071D38] dark:text-slate-200 flex items-center gap-1 mt-1 capitalize">
                      <Video className="w-3.5 h-3.5 text-[#0F7A6E]" aria-hidden="true" />
                      {opportunity.workshopDetails.mode}
                    </span>
                  </div>
                )}
                {(hasMeaningfulValue(opportunity.workshopDetails.registrationFee) ||
                  hasMeaningfulValue(opportunity.workshopDetails.fees)) && (
                  <div className="p-3 bg-white dark:bg-[#0D1B2E] rounded-xl border border-[#E3EAF1] dark:border-[#1E334D]">
                    <span className="text-[#5A6B82] block font-medium">Registration Fee</span>
                    <span className="font-bold text-[#0F7A6E] dark:text-[#66DCCB] bio-mono block mt-1">
                      {opportunity.workshopDetails.registrationFee || opportunity.workshopDetails.fees}
                    </span>
                  </div>
                )}
                <div className="p-3 bg-white dark:bg-[#0D1B2E] rounded-xl border border-[#E3EAF1] dark:border-[#1E334D]">
                  <span className="text-[#5A6B82] block font-medium">Certificate</span>
                  <span className="font-bold text-[#071D38] dark:text-slate-200 flex items-center gap-1 mt-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#0F7A6E]" aria-hidden="true" />
                    {(opportunity.workshopDetails.certificateProvided ??
                      opportunity.workshopDetails.certificateAvailable)
                      ? 'Yes (Per Organizer)'
                      : 'Confirm on Portal'}
                  </span>
                </div>
              </div>

              {(opportunity.workshopDetails.speakers || opportunity.workshopDetails.speakerOrTrainer) && (
                <div className="text-xs text-[#47586E] dark:text-slate-300 pt-1">
                  <span className="font-semibold text-[#071D38] dark:text-white">Instructors / Faculty: </span>
                  {opportunity.workshopDetails.speakers
                    ? opportunity.workshopDetails.speakers.join(', ')
                    : opportunity.workshopDetails.speakerOrTrainer}
                </div>
              )}
            </div>
          )}

          {/* Eligible Branches & Qualifications */}
          {(opportunity.branches.length > 0 ||
            hasMeaningfulValue(opportunity.qualification) ||
            (opportunity.qualifications && opportunity.qualifications.length > 0)) && (
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-[#071D38] dark:text-white flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-[#0F7A6E]" aria-hidden="true" />
                <span>Eligible Branches &amp; Qualifications</span>
              </h3>
              {opportunity.branches.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {opportunity.branches.map((bId) => {
                    const b = EDUCATIONAL_BRANCHES.find((item) => item.id === bId);
                    return (
                      <Badge key={bId} variant="info">
                        {b?.name || bId}
                      </Badge>
                    );
                  })}
                </div>
              )}
              {(hasMeaningfulValue(opportunity.qualification) ||
                (opportunity.qualifications && opportunity.qualifications.length > 0)) && (
                <p className="text-xs sm:text-sm text-[#47586E] dark:text-slate-300 pt-1">
                  <span className="font-semibold text-[#071D38] dark:text-white">
                    Minimum Degree Requirement:{' '}
                  </span>
                  {opportunity.qualification || opportunity.qualifications?.join(', ')}
                </p>
              )}
            </div>
          )}

          {/* Description */}
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-[#071D38] dark:text-white flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-[#0F7A6E]" aria-hidden="true" />
              <span>{opportunity.type === 'course' ? 'Course Description' : 'Role Overview'}</span>
            </h3>
            <p className="text-sm text-[#47586E] dark:text-slate-300 leading-relaxed whitespace-pre-line">
              {opportunity.description}
            </p>
          </div>

          {/* Responsibilities */}
          {opportunity.responsibilities && opportunity.responsibilities.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-[#071D38] dark:text-white">Key Responsibilities</h3>
              <ul className="space-y-1.5 text-sm text-[#47586E] dark:text-slate-300">
                {opportunity.responsibilities.map((resp: string, i: number) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#0F7A6E] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{resp}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Requirements & Skills */}
          {((opportunity.requirements && opportunity.requirements.length > 0) ||
            (opportunity.skills && opportunity.skills.length > 0)) && (
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-[#071D38] dark:text-white flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#0F7A6E]" aria-hidden="true" />
                <span>Skills &amp; Requirements</span>
              </h3>
              <div className="flex flex-wrap gap-2">
                {(opportunity.requirements || opportunity.skills || []).map((req: string, i: number) => (
                  <span
                    key={i}
                    className="text-xs px-2.5 py-1 rounded-lg bg-[#F7FAFD] dark:bg-[#12243B] border border-[#E3EAF1] dark:border-[#1E334D] text-[#13243B] dark:text-slate-200 font-medium"
                  >
                    {req}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Course Details (if type is course) */}
          {opportunity.type === 'course' &&
            (() => {
              const isThirdParty = opportunity.courseDetails?.providerType !== 'bionexa';
              const pricingType =
                opportunity.courseDetails?.pricingType ||
                (opportunity.salaryTier === 'unpaid'
                  ? 'free'
                  : opportunity.salaryTier === 'paid'
                  ? 'paid'
                  : 'unspecified');
              const providerLabel =
                opportunity.courseDetails?.provider || opportunity.organization || 'Course Provider';
              return (
                <div className="p-4 bg-[#F7FAFD] dark:bg-[#12243B] border border-[#E3EAF1] dark:border-[#1E334D] rounded-xl space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-bold text-[#071D38] dark:text-white text-sm">
                      <BookOpen className="w-4 h-4 text-[#0F7A6E]" aria-hidden="true" />
                      <span>Course Specifications</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant={isThirdParty ? 'neutral' : 'verified'}>
                        {isThirdParty ? 'Third-Party Course' : 'BIO-INEXA Provided'}
                      </Badge>
                      {pricingType === 'free' && <Badge variant="verified">Free</Badge>}
                      {pricingType === 'paid' && <Badge variant="info">Paid</Badge>}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                    <div>
                      <span className="text-[#5A6B82] block">Provider / Institution</span>
                      <span className="font-semibold text-[#071D38] dark:text-white">{providerLabel}</span>
                    </div>
                    {hasMeaningfulValue(opportunity.courseDetails?.duration || opportunity.duration) && (
                      <div>
                        <span className="text-[#5A6B82] block">Duration</span>
                        <span className="font-semibold text-[#071D38] dark:text-white">
                          {opportunity.courseDetails?.duration || opportunity.duration}
                        </span>
                      </div>
                    )}
                    {hasMeaningfulValue(opportunity.courseDetails?.deliveryMode || opportunity.location) && (
                      <div>
                        <span className="text-[#5A6B82] block">Delivery Mode</span>
                        <span className="font-semibold text-[#071D38] dark:text-white">
                          {opportunity.courseDetails?.deliveryMode || opportunity.location}
                        </span>
                      </div>
                    )}
                    {hasMeaningfulValue(opportunity.courseDetails?.fees || opportunity.fees) && (
                      <div>
                        <span className="text-[#5A6B82] block">Fees</span>
                        <span className="font-semibold text-[#0F7A6E] dark:text-[#66DCCB] bio-mono">
                          {opportunity.courseDetails?.fees || opportunity.fees}
                        </span>
                      </div>
                    )}
                  </div>

                  {(opportunity.courseDetails?.eligibility || opportunity.eligibility) && (
                    <div className="text-xs text-[#47586E] dark:text-slate-300 pt-2 border-t border-[#E3EAF1] dark:border-[#1E334D]">
                      <span className="font-semibold text-[#071D38] dark:text-white">Eligibility: </span>
                      {opportunity.courseDetails?.eligibility || opportunity.eligibility}
                    </div>
                  )}

                  {opportunity.courseDetails?.certificateInfo && (
                    <div className="text-xs text-[#47586E] dark:text-slate-300">
                      <span className="font-semibold text-[#071D38] dark:text-white">
                        {isThirdParty
                          ? 'Provider Certificate Information: '
                          : 'BIO-INEXA Certificate Information: '}
                      </span>
                      {opportunity.courseDetails.certificateInfo}
                    </div>
                  )}

                  {opportunity.courseDetails?.syllabus &&
                    opportunity.courseDetails.syllabus.length > 0 && (
                      <div className="space-y-1.5 pt-2 border-t border-[#E3EAF1] dark:border-[#1E334D]">
                        <div className="text-xs font-bold text-[#071D38] dark:text-white">
                          Curriculum Modules
                        </div>
                        <ul className="list-disc list-inside space-y-1 text-xs text-[#47586E] dark:text-slate-300">
                          {opportunity.courseDetails.syllabus.map((mod, idx) => (
                            <li key={idx}>{mod}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                </div>
              );
            })()}

          {/* Next Steps Checklist */}
          <div className="p-4 bg-[#F7FAFD] dark:bg-[#12243B] border border-[#E3EAF1] dark:border-[#1E334D] rounded-xl space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#071D38] dark:text-white flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#0F7A6E]" aria-hidden="true" />
                <span>Application Next Steps</span>
              </h3>
              <Badge variant={deadlineInfo.badgeVariant}>{deadlineInfo.label}</Badge>
            </div>
            <ol className="space-y-2 text-xs text-[#47586E] dark:text-slate-300">
              {nextSteps.map((step) => (
                <li key={step.step} className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-[#E6F6F3] dark:bg-teal-950 text-[#0F7A6E] dark:text-[#66DCCB] font-bold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                    {step.step}
                  </span>
                  <span>
                    <strong className="text-[#071D38] dark:text-white">{step.title}:</strong> {step.detail}
                  </span>
                </li>
              ))}
            </ol>
          </div>

          {/* Source Attribution & Legal Disclaimer */}
          <div className="p-4 bg-[#F7FAFD] dark:bg-[#12243B] border border-[#E3EAF1] dark:border-[#1E334D] rounded-xl space-y-2 text-xs">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 font-semibold text-[#071D38] dark:text-white">
                <Info className="w-3.5 h-3.5 text-[#0F7A6E]" aria-hidden="true" />
                <span>Source Attribution &amp; Trust Notice</span>
              </div>
              <span className="text-[#5A6B82] bio-mono text-[11px]">ID: {opportunity.id}</span>
            </div>
            <p className="text-[#47586E] dark:text-slate-300 leading-relaxed">
              {trustInfo.explanation} BIO-INEXA never charges candidates to view or apply for opportunities.
            </p>
            {(opportunity.source?.originalUrl || opportunity.sourceUrl) && (
              <a
                href={opportunity.source?.originalUrl || opportunity.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[#0F7A6E] dark:text-[#66DCCB] font-semibold hover:underline pt-0.5"
              >
                <span>View original official notice</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>

        {/* Modal Footer CTA */}
        <div className="sticky bottom-0 bg-white/95 dark:bg-[#0D1B2E]/95 backdrop-blur-md px-5 sm:px-6 py-4 border-t border-[#E3EAF1] dark:border-[#1E334D] flex flex-wrap items-center justify-between gap-3">
          {onBookmarkToggle && (
            <button
              type="button"
              onClick={() => onBookmarkToggle(opportunity.id)}
              className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2.5 rounded-xl border transition-colors cursor-pointer ${
                isBookmarked
                  ? 'bg-[#FFFBEB] dark:bg-amber-950/40 border-[#FDE68A] dark:border-amber-800 text-[#92400E] dark:text-amber-300'
                  : 'border-[#CBD8E4] dark:border-[#2B4566] text-[#13243B] dark:text-slate-200 hover:bg-[#F7FAFD] dark:hover:bg-[#12243B]'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" fill={isBookmarked ? 'currentColor' : 'none'} />
              <span>{isBookmarked ? 'Saved' : 'Save for Later'}</span>
            </button>
          )}

          <div className="flex flex-wrap items-center gap-2.5 ml-auto">
            {(opportunity.type === 'job' || opportunity.type === 'biotech_job') && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  navigate(`/jobs/${opportunity.id}`);
                }}
                className="px-3 py-2 text-xs font-semibold text-[#0F7A6E] dark:text-[#66DCCB] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <span>Open Full Job Page</span>
                <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
            <Button type="button" variant="ghost" size="sm" onClick={onClose}>
              Close
            </Button>
            {isUnavailable ? (
              <Button type="button" variant="secondary" size="sm" disabled>
                {isExpired
                  ? 'Applications Closed (Expired)'
                  : isClosed
                  ? 'Registration Closed'
                  : actionState.statusLabel}
              </Button>
            ) : opportunity.applicationUrl ? (
              <a
                href={opportunity.applicationUrl}
                target={opportunity.applicationUrl.startsWith('/') ? '_self' : '_blank'}
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#0F7A6E] hover:bg-[#0C655B] rounded-xl shadow-xs transition-colors"
              >
                <span>
                  {opportunity.type === 'workshop'
                    ? 'Register for Workshop'
                    : opportunity.type === 'course'
                    ? 'Go to Official Course Portal'
                    : 'Apply on Official Portal'}
                </span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            ) : (
              <Button type="button" variant="secondary" size="sm" disabled>
                Application Link Unavailable
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
