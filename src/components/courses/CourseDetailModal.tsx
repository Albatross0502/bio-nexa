import React, { useState, useEffect } from 'react';
import {
  Award,
  BookOpen,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  Globe,
  GraduationCap,
  ListChecks,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { UnifiedCourse } from '../../services/courses/courseHelpers';
import {
  classifyCoursePricing,
  isCourseExpired,
  isCourseRegistrationClosed,
  normalizeCourseProviderType,
  validateCourseRegistrationUrl,
} from '../../services/courses/courseHelpers';
import {
  describeDeadlineStatus,
  describeVerificationTrust,
  getOpportunityNextSteps,
  hasMeaningfulValue,
} from '../../services/opportunities/opportunityJourneyHelpers';
import { optimizeRemoteImageUrl } from '../../services/seo/seoManager';
import { Badge, Button, NoticeBanner } from '../ui';

interface CourseDetailModalProps {
  course: UnifiedCourse | null;
  onClose: () => void;
}

export const CourseDetailModal: React.FC<CourseDetailModalProps> = ({ course, onClose }) => {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [course?.id]);

  useEffect(() => {
    if (!course) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [course, onClose]);

  if (!course) return null;

  const title = course.title || course.name || 'Biotechnology Course';
  const category = (course.category || '').trim() || 'Biotechnology';
  const expired = isCourseExpired(course);
  const isClosed = isCourseRegistrationClosed(course);
  const providerType = normalizeCourseProviderType(course.providerType);
  const isThirdParty = providerType === 'third_party';
  const pricingType = classifyCoursePricing(course.fees, course.pricingType);
  const destinationUrl = course.registrationUrl || course.registrationLink || '';
  const urlValidation = validateCourseRegistrationUrl(destinationUrl);
  const hasValidUrl = urlValidation.valid;
  const rawImage = (course.imageUrl || '').trim();
  const showFallbackHeader = imgError || !rawImage;
  const curriculum = course.curriculum || course.syllabus || [];
  const certInfo = (course.certificateInfo || '').trim();
  const eligibility = (course.eligibility || '').trim();
  const providerName = (course.provider || '').trim() || (isThirdParty ? 'External Course Provider' : 'BIO-INEXA');
  const isActionable = !expired && !isClosed && hasValidUrl;

  const deadlineInfo = describeDeadlineStatus({
    deadline: course.registrationDeadline,
    isExpired: expired,
    isClosed,
  });

  const trustInfo = describeVerificationTrust({
    status: expired ? 'Expired' : isClosed ? 'Closed' : hasValidUrl ? 'Verified' : 'Pending Verification',
    isThirdParty,
    isExpired: expired || isClosed,
    providerName,
  });

  const nextSteps = getOpportunityNextSteps({
    type: 'course',
    isActionable,
    isExpired: expired || isClosed,
    destinationDomain: hasValidUrl ? urlValidation.domain : null,
    isThirdParty,
  });

  const specTiles = [
    hasMeaningfulValue(course.duration)
      ? { label: 'Duration', value: course.duration!, icon: Clock, tone: 'default' as const }
      : null,
    hasMeaningfulValue(course.deliveryMode)
      ? { label: 'Delivery Mode', value: course.deliveryMode!, icon: Globe, tone: 'default' as const }
      : null,
    hasMeaningfulValue(course.fees)
      ? {
          label: `Fees (${pricingType === 'free' ? 'Free' : pricingType === 'paid' ? 'Paid' : 'Listed'})`,
          value: course.fees!,
          icon: BookOpen,
          tone: 'accent' as const,
        }
      : null,
    {
      label: 'Registration Deadline',
      value: hasMeaningfulValue(course.registrationDeadline)
        ? course.registrationDeadline!
        : 'Check provider portal',
      icon: Calendar,
      tone: isClosed || expired ? ('danger' as const) : ('default' as const),
    },
  ].filter(Boolean) as Array<{
    label: string;
    value: string;
    icon: React.ComponentType<{ className?: string }>;
    tone: 'default' | 'accent' | 'danger';
  }>;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#071D38]/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="course-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white dark:bg-[#0D1B2E] rounded-2xl shadow-2xl border border-[#E3EAF1] dark:border-[#1E334D] overflow-hidden max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Course Banner Image (decluttered: max 2 badges) */}
        <div className="relative h-36 sm:h-44 w-full bg-[#071D38] shrink-0">
          {showFallbackHeader ? (
            <div className="w-full h-full flex flex-col items-center justify-center px-6 text-center text-white/90">
              <GraduationCap className="w-9 h-9 text-[#26B7A5] mb-1.5" aria-hidden="true" />
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-200">
                {category}
              </span>
            </div>
          ) : (
            <img
              src={optimizeRemoteImageUrl(rawImage, 900)}
              alt={`${title} — ${category} course banner by ${providerName}`}
              onError={() => setImgError(true)}
              referrerPolicy="no-referrer"
              decoding="async"
              className="w-full h-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#071D38]/90 via-[#071D38]/35 to-transparent" />

          <button
            type="button"
            onClick={onClose}
            aria-label="Close course details"
            className="absolute top-3 right-3 p-2 rounded-xl bg-[#071D38]/80 hover:bg-[#071D38] text-white border border-white/15 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="absolute bottom-3 left-5 right-5 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-white/95 text-[#071D38]">
              <BookOpen className="w-3.5 h-3.5 text-[#0F7A6E]" aria-hidden="true" />
              <span>{category}</span>
            </span>

            <span
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold ${
                expired || isClosed
                  ? 'bg-[#FFF1F2] text-[#9F1239]'
                  : 'bg-[#E6F6F3] text-[#0F514A]'
              }`}
            >
              <span>{expired ? 'Course Expired' : isClosed ? 'Enrollment Closed' : 'Enrollment Open'}</span>
            </span>
          </div>
        </div>

        {/* Scrollable Details Body */}
        <div className="p-5 sm:p-6 space-y-5 overflow-y-auto flex-1 text-sm">
          {/* Header Metadata & Title */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge variant={isThirdParty ? 'neutral' : 'verified'}>
                {isThirdParty ? 'Third-Party Course' : 'BIO-INEXA Provided'}
              </Badge>
              {course.level && <Badge variant="info">{course.level}</Badge>}
              {pricingType === 'free' && <Badge variant="verified">Free</Badge>}
              {pricingType === 'paid' && <Badge variant="neutral">Paid</Badge>}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#0F7A6E] dark:text-[#66DCCB]">
                <Building2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{providerName}</span>
              </div>
              {hasValidUrl && urlValidation.domain && (
                <span className="text-[11px] bio-mono text-[#5A6B82] dark:text-slate-400">
                  Official portal: {urlValidation.domain}
                </span>
              )}
            </div>

            <h2
              id="course-modal-title"
              className="text-xl sm:text-2xl font-bold text-[#071D38] dark:text-white leading-snug"
            >
              {title}
            </h2>

            {course.instructor && course.instructor !== course.provider && (
              <p className="text-xs text-[#5A6B82] dark:text-slate-400">
                Instructor / Coordinator: <strong className="text-[#13243B] dark:text-slate-200">{course.instructor}</strong>
              </p>
            )}
          </div>

          {(expired || isClosed) && (
            <NoticeBanner
              tone="warning"
              title={expired ? 'This Course Cohort Has Expired' : 'Enrollment Window Closed'}
            >
              Direct enrollment links are disabled for closed cohorts. Check the provider&apos;s official website for upcoming sessions.
            </NoticeBanner>
          )}

          {/* Specification Cards (only populated fields + deadline) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {specTiles.map((tile) => {
              const Icon = tile.icon;
              return (
                <div
                  key={tile.label}
                  className="p-3 bg-[#F7FAFD] dark:bg-[#12243B] border border-[#E3EAF1] dark:border-[#1E334D] rounded-xl"
                >
                  <span className="text-[11px] font-medium text-[#5A6B82] dark:text-slate-400 block">
                    {tile.label}
                  </span>
                  <span
                    className={`text-xs font-bold mt-1 flex items-center gap-1.5 ${
                      tile.tone === 'accent'
                        ? 'bio-mono text-[#0F7A6E] dark:text-[#66DCCB]'
                        : tile.tone === 'danger'
                        ? 'text-[#BE123C] dark:text-rose-400'
                        : 'text-[#071D38] dark:text-white'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0 opacity-80" aria-hidden="true" />
                    <span className="leading-snug">{tile.value}</span>
                  </span>
                </div>
              );
            })}
          </div>

          {/* Course Description */}
          <div className="space-y-1.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#5A6B82] dark:text-slate-400">
              Course Overview
            </h3>
            <p className="text-sm text-[#47586E] dark:text-slate-300 leading-relaxed whitespace-pre-line">
              {course.description}
            </p>
          </div>

          {/* Eligibility (only shown if saved) */}
          {eligibility && (
            <div className="p-4 rounded-xl bg-[#F0FAF8] dark:bg-teal-950/30 border border-[#BDE7DF] dark:border-teal-800/60 space-y-1">
              <h3 className="font-bold text-[#0F514A] dark:text-[#66DCCB] flex items-center gap-1.5 text-xs">
                <GraduationCap className="w-4 h-4" aria-hidden="true" />
                <span>Eligibility</span>
              </h3>
              <p className="text-xs sm:text-sm text-[#13243B] dark:text-slate-200 leading-relaxed">
                {eligibility}
              </p>
            </div>
          )}

          {/* Curriculum */}
          {curriculum.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#5A6B82] dark:text-slate-400 flex items-center gap-1.5">
                <ListChecks className="w-4 h-4 text-[#0F7A6E]" aria-hidden="true" />
                <span>Curriculum ({curriculum.length} Modules)</span>
              </h3>
              <ul className="space-y-1.5 text-xs sm:text-sm">
                {curriculum.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 p-2.5 bg-[#F7FAFD] dark:bg-[#12243B] rounded-xl border border-[#E3EAF1] dark:border-[#1E334D] text-[#13243B] dark:text-slate-200"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#0F7A6E] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Certificate Info (Only displayed if saved — never fabricated) */}
          {certInfo && (
            <div className="p-4 rounded-xl bg-[#FFFBEB] dark:bg-amber-950/30 border border-[#FDE68A] dark:border-amber-800/60 space-y-1">
              <h3 className="font-bold text-[#92400E] dark:text-amber-200 flex items-center gap-1.5 text-xs">
                <Award className="w-4 h-4 text-[#B45309] dark:text-amber-400" aria-hidden="true" />
                <span>
                  {isThirdParty ? 'Provider Certificate Information' : 'BIO-INEXA Certificate Information'}
                </span>
              </h3>
              <p className="text-xs text-[#92400E]/90 dark:text-amber-200/90 leading-relaxed">
                {certInfo}
              </p>
            </div>
          )}

          {/* What Happens Next */}
          <div className="p-4 rounded-xl bg-[#F7FAFD] dark:bg-[#12243B] border border-[#E3EAF1] dark:border-[#1E334D] space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#071D38] dark:text-white flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#0F7A6E]" aria-hidden="true" />
                <span>Next Steps to Enroll</span>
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

          {/* Explicit Provider Provenance Transparency */}
          <div className="p-3.5 rounded-xl bg-[#F7FAFD] dark:bg-[#12243B] border border-[#E3EAF1] dark:border-[#1E334D] flex items-start gap-2.5 text-xs text-[#47586E] dark:text-slate-300">
            <ShieldCheck className="w-4 h-4 text-[#0F7A6E] shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              <strong className="text-[#071D38] dark:text-white">{trustInfo.label}:</strong>{' '}
              {trustInfo.explanation}
            </span>
          </div>
        </div>

        {/* Pinned Modal Footer Actions */}
        <div className="shrink-0 flex flex-wrap items-center justify-end gap-2.5 px-5 sm:px-6 py-3.5 border-t border-[#E3EAF1] dark:border-[#1E334D] bg-white dark:bg-[#0D1B2E]">
          <Button type="button" variant="ghost" size="sm" onClick={onClose}>
            Close
          </Button>

          {expired ? (
            <Button type="button" variant="secondary" size="sm" disabled>
              Course Expired
            </Button>
          ) : isClosed ? (
            <Button type="button" variant="secondary" size="sm" disabled>
              Enrollment Closed
            </Button>
          ) : !hasValidUrl ? (
            <Button type="button" variant="secondary" size="sm" disabled>
              Registration Link Pending
            </Button>
          ) : (
            <a
              href={urlValidation.normalizedUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0F7A6E] hover:bg-[#0C655B] text-white text-xs font-semibold rounded-xl shadow-xs transition-colors"
            >
              <span>Enroll on {urlValidation.domain}</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
};
