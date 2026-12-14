import React, { useState, useEffect } from 'react';
import {
  Building,
  ExternalLink,
  Globe,
  User,
  Users,
  X,
  AlertCircle,
  ShieldCheck,
  FlaskConical,
  Award,
  GraduationCap,
  CheckCircle2,
  Calendar,
} from 'lucide-react';
import type { UnifiedWorkshop } from './WorkshopCard';
import {
  getWorkshopVerificationState,
  isWorkshopRegistrationClosed,
  normalizeWorkshopFormat,
  validateWorkshopRegistrationUrl,
} from '../../services/workshops/workshopHelpers';
import {
  describeDeadlineStatus,
  getOpportunityNextSteps,
} from '../../services/opportunities/opportunityJourneyHelpers';
import { optimizeRemoteImageUrl } from '../../services/seo/seoManager';
import { Badge, Button, NoticeBanner } from '../ui';

interface WorkshopDetailModalProps {
  workshop: UnifiedWorkshop | null;
  onClose: () => void;
}

export const WorkshopDetailModal: React.FC<WorkshopDetailModalProps> = ({ workshop, onClose }) => {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [workshop?.id]);

  useEffect(() => {
    if (!workshop) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [workshop, onClose]);

  if (!workshop) return null;

  const title = workshop.title || workshop.name || '';
  const organizer = (workshop.organizer || '').trim();
  const instructor = (workshop.instructor || '').trim();
  const format = normalizeWorkshopFormat(workshop.format || workshop.workMode);
  const isClosed = isWorkshopRegistrationClosed(workshop);
  const verificationState = getWorkshopVerificationState(workshop);
  const destinationUrl = workshop.registrationUrl || workshop.registrationLink || '';
  const urlCheck = validateWorkshopRegistrationUrl(destinationUrl);
  const capacity = typeof workshop.capacity === 'number' && workshop.capacity > 0 ? workshop.capacity : null;
  const hasValidImage = Boolean(workshop.imageUrl && !imgError);
  const isActionable = !isClosed && urlCheck.valid;

  const deadlineInfo = describeDeadlineStatus({
    deadline: workshop.registrationDeadline || workshop.date,
    isClosed,
    isExpired: isClosed,
  });

  const nextSteps = getOpportunityNextSteps({
    type: 'workshop',
    isActionable,
    isExpired: isClosed,
    destinationDomain: urlCheck.valid ? urlCheck.domain : null,
    isThirdParty: true,
  });

  const highlightItems = [
    workshop.date ? { label: 'Workshop Date', value: workshop.date, accent: false } : null,
    workshop.time ? { label: 'Session Time', value: workshop.time, accent: false } : null,
    workshop.duration ? { label: 'Duration', value: workshop.duration, accent: false } : null,
    workshop.fees ? { label: 'Registration Fee', value: workshop.fees, accent: true } : null,
    capacity !== null ? { label: 'Seat Capacity', value: `${capacity} Seats`, accent: false } : null,
    workshop.lastCheckedDate ? { label: 'Last Checked', value: workshop.lastCheckedDate, accent: false } : null,
  ].filter(Boolean) as Array<{ label: string; value: string; accent: boolean }>;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#071D38]/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="workshop-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white dark:bg-[#0D1B2E] rounded-2xl shadow-2xl border border-[#E3EAF1] dark:border-[#1E334D] overflow-hidden max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Banner Image (decluttered: max 2 high-signal badges over banner) */}
        <div className="relative h-40 sm:h-48 w-full bg-[#071D38] shrink-0">
          {hasValidImage ? (
            <img
              src={optimizeRemoteImageUrl(workshop.imageUrl!, 900)}
              alt={`${title} — ${format} biotechnology workshop banner${organizer ? ` by ${organizer}` : ''}`}
              onError={() => setImgError(true)}
              referrerPolicy="no-referrer"
              decoding="async"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-white/90">
              <FlaskConical className="w-9 h-9 text-[#26B7A5] mb-2" aria-hidden="true" />
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-200">
                {workshop.category || 'Biotechnology Workshop'}
              </span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#071D38]/90 via-[#071D38]/35 to-transparent" />

          <button
            type="button"
            onClick={onClose}
            aria-label="Close workshop details"
            className="absolute top-3 right-3 p-2 rounded-xl bg-[#071D38]/80 hover:bg-[#071D38] text-white border border-white/15 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="absolute bottom-3 left-5 right-5 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-white/95 text-[#071D38]">
              {format === 'Offline' ? (
                <Building className="w-3.5 h-3.5 text-[#0F7A6E]" aria-hidden="true" />
              ) : (
                <Globe className="w-3.5 h-3.5 text-[#0F7A6E]" aria-hidden="true" />
              )}
              <span>{format} Workshop</span>
            </span>

            <span
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold ${
                isClosed
                  ? 'bg-[#FFF1F2] text-[#9F1239]'
                  : !urlCheck.valid
                  ? 'bg-[#FFFBEB] text-[#92400E]'
                  : 'bg-[#E6F6F3] text-[#0F514A]'
              }`}
            >
              <span>{verificationState.lifecycleLabel}</span>
            </span>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="p-5 sm:p-6 space-y-5 overflow-y-auto flex-1 text-sm">
          {/* Header Metadata & Title */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={isClosed ? 'expired' : urlCheck.valid ? 'verified' : 'pending'}>
                {verificationState.verificationLabel}
              </Badge>
              {workshop.category && <Badge variant="neutral">{workshop.category}</Badge>}
              {workshop.featured && !isClosed && <Badge variant="info">Featured</Badge>}
            </div>

            {(organizer || instructor) && (
              <p className="text-xs font-semibold uppercase tracking-wider text-[#0F7A6E] dark:text-[#66DCCB]">
                {organizer || instructor}
              </p>
            )}

            <h2
              id="workshop-modal-title"
              className="text-xl sm:text-2xl font-bold text-[#071D38] dark:text-white leading-snug"
            >
              {title}
            </h2>
          </div>

          {/* Closed / Unavailable Notice */}
          {isClosed && (
            <NoticeBanner tone="warning" title="Registration Closed for This Cohort">
              This workshop date or registration deadline has passed. Details remain available for syllabus and organizer reference.
            </NoticeBanner>
          )}

          {/* Key Highlights Grid (only saved values) */}
          {highlightItems.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {highlightItems.map((item) => (
                <div
                  key={item.label}
                  className="p-3 bg-[#F7FAFD] dark:bg-[#12243B] border border-[#E3EAF1] dark:border-[#1E334D] rounded-xl"
                >
                  <span className="text-[11px] font-medium text-[#5A6B82] dark:text-slate-400 block">
                    {item.label}
                  </span>
                  <span
                    className={`text-xs sm:text-sm font-bold mt-0.5 block ${
                      item.accent
                        ? 'bio-mono text-[#0F7A6E] dark:text-[#66DCCB]'
                        : 'text-[#071D38] dark:text-white'
                    }`}
                  >
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Description */}
          {workshop.description && (
            <div className="space-y-1.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#5A6B82] dark:text-slate-400">
                Curriculum &amp; Program Scope
              </h3>
              <p className="text-sm text-[#47586E] dark:text-slate-300 leading-relaxed whitespace-pre-line">
                {workshop.description}
              </p>
            </div>
          )}

          {/* Organizer, Instructor, Venue, Eligibility, Certificate */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            {organizer && (
              <div className="space-y-1">
                <h3 className="text-xs font-bold text-[#071D38] dark:text-white flex items-center gap-1.5">
                  <Building className="w-3.5 h-3.5 text-[#0F7A6E]" aria-hidden="true" />
                  <span>Host Organizer</span>
                </h3>
                <p className="text-xs text-[#47586E] dark:text-slate-300">{organizer}</p>
              </div>
            )}

            {instructor && instructor !== organizer && (
              <div className="space-y-1">
                <h3 className="text-xs font-bold text-[#071D38] dark:text-white flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-[#0F7A6E]" aria-hidden="true" />
                  <span>Lead Instructor / Faculty</span>
                </h3>
                <p className="text-xs text-[#47586E] dark:text-slate-300">{instructor}</p>
              </div>
            )}

            {(workshop.venue || workshop.location) && (
              <div className="space-y-1">
                <h3 className="text-xs font-bold text-[#071D38] dark:text-white flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-[#0F7A6E]" aria-hidden="true" />
                  <span>Venue &amp; Meeting Logistics</span>
                </h3>
                <p className="text-xs text-[#47586E] dark:text-slate-300">
                  {workshop.venue || workshop.location}
                </p>
              </div>
            )}

            {capacity !== null && (
              <div className="space-y-1">
                <h3 className="text-xs font-bold text-[#071D38] dark:text-white flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-[#0F7A6E]" aria-hidden="true" />
                  <span>Seat Capacity</span>
                </h3>
                <p className="text-xs text-[#47586E] dark:text-slate-300">{capacity} participants</p>
              </div>
            )}

            {workshop.eligibility && (
              <div className="space-y-1">
                <h3 className="text-xs font-bold text-[#071D38] dark:text-white flex items-center gap-1.5">
                  <GraduationCap className="w-3.5 h-3.5 text-[#0F7A6E]" aria-hidden="true" />
                  <span>Eligibility</span>
                </h3>
                <p className="text-xs text-[#47586E] dark:text-slate-300">{workshop.eligibility}</p>
              </div>
            )}

            {workshop.certificateInfo && (
              <div className="space-y-1">
                <h3 className="text-xs font-bold text-[#071D38] dark:text-white flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5 text-[#0F7A6E]" aria-hidden="true" />
                  <span>Certificate Information</span>
                </h3>
                <p className="text-xs text-[#47586E] dark:text-slate-300">{workshop.certificateInfo}</p>
              </div>
            )}
          </div>

          {/* Skills Covered */}
          {workshop.skillsCovered && workshop.skillsCovered.length > 0 && (
            <div className="space-y-2 pt-3 border-t border-[#E3EAF1] dark:border-[#1E334D]">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#5A6B82] dark:text-slate-400">
                Hands-on Competencies Covered
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {workshop.skillsCovered.map((s) => (
                  <span
                    key={s}
                    className="px-2.5 py-1 rounded-lg bg-[#F0FAF8] dark:bg-teal-950/50 text-[#0F514A] dark:text-[#66DCCB] border border-[#BDE7DF] dark:border-teal-800 text-xs font-medium"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* What Happens Next (Clear Registration Guidance) */}
          <div className="p-4 rounded-xl bg-[#F7FAFD] dark:bg-[#12243B] border border-[#E3EAF1] dark:border-[#1E334D] space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#071D38] dark:text-white flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#0F7A6E]" aria-hidden="true" />
                <span>How Registration Works</span>
              </h3>
              <Badge variant={deadlineInfo.badgeVariant}>{deadlineInfo.label}</Badge>
            </div>
            <ol className="space-y-2 text-xs text-[#47586E] dark:text-slate-300">
              {nextSteps.map((item) => (
                <li key={item.step} className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-[#E6F6F3] dark:bg-teal-950 text-[#0F7A6E] dark:text-[#66DCCB] font-bold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                    {item.step}
                  </span>
                  <span>
                    <strong className="text-[#071D38] dark:text-white">{item.title}:</strong> {item.detail}
                  </span>
                </li>
              ))}
            </ol>
          </div>

          {/* Registration Deadline & Official Destination Audit */}
          <div className="p-4 rounded-xl bg-[#FFFBEB] dark:bg-amber-950/35 border border-[#FDE68A] dark:border-amber-800/60 flex items-start gap-3 text-xs">
            <Calendar className="w-4 h-4 text-[#B45309] dark:text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1">
              <div className="font-bold text-[#92400E] dark:text-amber-200 flex flex-wrap items-center gap-2">
                <span>
                  Registration Deadline: {workshop.registrationDeadline || 'Check organizer portal'}
                </span>
              </div>
              <div className="text-[#92400E]/90 dark:text-amber-200/90 flex items-start gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  {urlCheck.valid && urlCheck.domain
                    ? `External host portal: ${urlCheck.domain}. Registrations are completed directly with the organizer.`
                    : 'No verified external registration URL is currently published for this workshop.'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Pinned Footer Actions */}
        <div className="shrink-0 flex flex-wrap items-center justify-between gap-3 px-5 sm:px-6 py-3.5 border-t border-[#E3EAF1] dark:border-[#1E334D] bg-white dark:bg-[#0D1B2E]">
          <span className="text-[11px] text-[#5A6B82] dark:text-slate-400 flex items-center gap-1">
            <AlertCircle className="w-3.5 h-3.5 text-[#0F7A6E]" aria-hidden="true" />
            <span>Confirm final fees &amp; seats on the organizer&apos;s website.</span>
          </span>

          <div className="flex items-center gap-2.5 ml-auto">
            <Button type="button" variant="ghost" size="sm" onClick={onClose}>
              Close
            </Button>
            {isClosed ? (
              <Button type="button" variant="secondary" size="sm" disabled>
                Registration Closed
              </Button>
            ) : !urlCheck.valid ? (
              <Button type="button" variant="secondary" size="sm" disabled>
                Registration Link Unavailable
              </Button>
            ) : (
              <a
                href={urlCheck.normalizedUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0F7A6E] hover:bg-[#0C655B] text-white text-xs font-semibold rounded-xl shadow-xs transition-colors"
              >
                <span>Register on Official Portal</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
