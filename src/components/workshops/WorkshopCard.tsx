import React, { useState } from 'react';
import {
  Calendar,
  Clock,
  MapPin,
  Globe,
  Building,
  User,
  ExternalLink,
  Bookmark,
  AlertCircle,
  Sparkles,
  Info,
  ShieldCheck,
  Users,
  Tag,
  X,
  FlaskConical,
  Award,
  CheckCircle2
} from 'lucide-react';
import {
  getWorkshopVerificationState,
  isWorkshopRegistrationClosed,
  normalizeWorkshopFormat,
  normalizeWorkshopStatus,
  validateWorkshopRegistrationUrl,
  type UnifiedWorkshop,
  type WorkshopApprovalStatus
} from '../../services/workshops/workshopHelpers';
import { optimizeRemoteImageUrl } from '../../services/seo/seoManager';
import { Badge, CountryFlagBadge } from '../ui';

export type { UnifiedWorkshop };

interface WorkshopCardProps {
  workshop: UnifiedWorkshop;
  onSelectDetails?: (workshop: UnifiedWorkshop) => void;
  isBookmarked?: boolean;
  onToggleBookmark?: (id: string, title: string) => void;
}

export const WorkshopCard: React.FC<WorkshopCardProps> = ({
  workshop,
  onSelectDetails,
  isBookmarked = false,
  onToggleBookmark
}) => {
  const [showDirectWarning, setShowDirectWarning] = useState(false);
  const [imgError, setImgError] = useState(false);

  const title = workshop.title || workshop.name || '';
  const organizer = (workshop.organizer || '').trim();
  const instructor = (workshop.instructor || '').trim();
  const displayHost = organizer || instructor;
  const destinationUrl = workshop.registrationUrl || workshop.registrationLink || '';
  const urlCheck = validateWorkshopRegistrationUrl(destinationUrl);
  const venue = (workshop.venue || workshop.location || '').trim();
  const time = (workshop.time || '').trim();
  const duration = (workshop.duration || '').trim();
  const deadline = (workshop.registrationDeadline || '').trim();
  const availability = (workshop.availability || 'Open').trim();
  const fees = (workshop.fees || '').trim();
  const format = normalizeWorkshopFormat(workshop.format || workshop.workMode);
  const isExpired = isWorkshopRegistrationClosed(workshop);
  const status = isExpired ? 'completed' : normalizeWorkshopStatus(workshop.status);
  const verificationState = getWorkshopVerificationState(workshop);
  const capacity = typeof workshop.capacity === 'number' && workshop.capacity > 0 ? workshop.capacity : null;
  const hasValidImage = Boolean(workshop.imageUrl && !imgError);

  const handleRegisterClick = (e: React.MouseEvent) => {
    if (isExpired) {
      e.preventDefault();
      return;
    }
    if (!urlCheck.valid) {
      e.preventDefault();
      setShowDirectWarning(true);
    }
  };

  return (
    <article className="group bg-white dark:bg-[#0D1B2E] rounded-2xl border border-[#E3EAF1] dark:border-[#1E334D] hover:border-[#26B7A5]/70 shadow-[0_1px_2px_rgba(7,29,56,0.04)] hover:shadow-[0_8px_24px_rgba(7,29,56,0.09)] transition-all duration-200 flex flex-col justify-between overflow-hidden relative">
      {/* Top Media & Badges */}
      <div>
        <div className="relative h-44 w-full overflow-hidden bg-gradient-to-br from-[#071D38] via-[#12385A] to-[#0F7A6E]">
          {hasValidImage ? (
            <img
              src={optimizeRemoteImageUrl(workshop.imageUrl!, 640)}
              alt={`${title} — ${format} biotechnology workshop${workshop.organizer ? ` by ${workshop.organizer}` : ''}`}
              onError={() => setImgError(true)}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              loading="lazy"
              decoding="async"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-white/90">
              <FlaskConical className="w-9 h-9 text-[#66DCCB] mb-2 opacity-90" aria-hidden="true" />
              <span className="text-[11px] font-semibold uppercase tracking-wider text-sky-100 line-clamp-1">
                {workshop.category || 'Biotechnology Training'}
              </span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#071D38]/85 via-[#071D38]/25 to-transparent" />

          {/* Clean Top Badges Overlay */}
          <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold backdrop-blur-md shadow-xs ${
                  format === 'Offline'
                    ? 'bg-[#0F7A6E]/95 text-white'
                    : format === 'Hybrid'
                    ? 'bg-indigo-700/90 text-white'
                    : 'bg-[#071D38]/90 text-white'
                }`}
              >
                {format === 'Offline' ? (
                  <Building className="w-3 h-3" aria-hidden="true" />
                ) : (
                  <Globe className="w-3 h-3" aria-hidden="true" />
                )}
                <span>{format}</span>
              </span>

              <span
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider backdrop-blur-md shadow-xs ${
                  verificationState.lifecycleLabel === 'Registration Open'
                    ? 'bg-emerald-600/95 text-white'
                    : verificationState.lifecycleLabel === 'Link Unavailable'
                    ? 'bg-amber-600/95 text-white'
                    : 'bg-slate-800/90 text-slate-200'
                }`}
              >
                {status === 'ongoing' && verificationState.lifecycleLabel === 'Registration Open' && (
                  <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                )}
                <span>{verificationState.lifecycleLabel}</span>
              </span>
            </div>

            {/* Bookmark button */}
            {onToggleBookmark && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleBookmark(workshop.id, title);
                }}
                aria-label={isBookmarked ? `Remove bookmark for ${title}` : `Bookmark ${title}`}
                className={`pointer-events-auto p-2 rounded-lg backdrop-blur-md transition-colors cursor-pointer ${
                  isBookmarked
                    ? 'bg-amber-500 text-white shadow-sm'
                    : 'bg-[#071D38]/65 hover:bg-[#071D38]/85 text-white hover:text-[#66DCCB]'
                }`}
                title={isBookmarked ? 'Remove bookmark' : 'Bookmark workshop'}
              >
                <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
              </button>
            )}
          </div>

          {/* Bottom Overlay Info (Duration & Fees — shown only when saved) */}
          {(duration || fees) && (
            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 text-[11px] text-white">
              {duration ? (
                <span className="inline-flex items-center gap-1 font-semibold text-[#66DCCB] drop-shadow-sm min-w-0 max-w-[46%]">
                  <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{duration}</span>
                </span>
              ) : (
                <span />
              )}
              {fees && (
                <span
                  title={fees}
                  className="font-mono font-bold bg-[#071D38]/85 px-2 py-0.5 rounded-md text-emerald-300 border border-emerald-400/30 truncate max-w-[52%]"
                >
                  {fees}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-5 space-y-3">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5 pb-2 border-b border-[#E3EAF1] dark:border-[#1E334D]">
              <CountryFlagBadge location={venue || workshop.organizer} />
              <div className="inline-flex items-center gap-2 text-xs font-bold">
                <span
                  className={`inline-flex items-center gap-1 ${
                    verificationState.verificationLabel === 'Verified'
                      ? 'text-[#0F766E] dark:text-[#5EEAD4]'
                      : 'text-[#B45309] dark:text-[#FCD34D]'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{verificationState.verificationLabel}</span>
                </span>
                {workshop.featured && !isExpired && (
                  <>
                    <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 text-[#0369A1] dark:text-[#7DD3FC]">
                      <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Featured</span>
                    </span>
                  </>
                )}
              </div>
            </div>

            {(displayHost || workshop.category) && (
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm md:text-xs text-[#0F7A6E] dark:text-[#66DCCB] font-semibold mb-1">
                {displayHost && (
                  <span className="inline-flex items-center gap-1 min-w-0">
                    <User className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{displayHost}</span>
                  </span>
                )}
                {displayHost && workshop.category && (
                  <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">·</span>
                )}
                {workshop.category && (
                  <span className="inline-flex items-center gap-1 text-[#5A6B82] dark:text-slate-400 font-medium">
                    <Tag className="w-3 h-3 shrink-0" aria-hidden="true" />
                    <span className="truncate">{workshop.category}</span>
                  </span>
                )}
              </div>
            )}

            {onSelectDetails ? (
              <h3 className="bio-card-title text-[#071D38] dark:text-slate-100 line-clamp-2">
                <button
                  type="button"
                  onClick={() => onSelectDetails(workshop)}
                  className="bio-card-title text-left text-[#071D38] dark:text-slate-100 hover:text-[#0F7A6E] dark:hover:text-[#66DCCB] transition-colors cursor-pointer"
                >
                  {title}
                </button>
              </h3>
            ) : (
              <h3 className="bio-card-title text-[#071D38] dark:text-slate-100 line-clamp-2">
                {title}
              </h3>
            )}
          </div>

          {workshop.description && (
            <p className="bio-card-desc text-[#5A6B82] dark:text-slate-300 line-clamp-2">
              {workshop.description}
            </p>
          )}

          {/* Key Facts Grid */}
          <div className="grid grid-cols-1 gap-2 pt-2.5 border-t border-[#E3EAF1] dark:border-[#1E334D] text-xs">
            {/* Date & Time */}
            {(workshop.date || time) && (
              <div className="flex items-center justify-between gap-2">
                {workshop.date && (
                  <div className="flex items-center gap-1.5 text-[#13243B] dark:text-slate-200">
                    <Calendar className="w-3.5 h-3.5 text-[#0F7A6E] dark:text-[#66DCCB] shrink-0" aria-hidden="true" />
                    <span className="font-semibold">{workshop.date}</span>
                  </div>
                )}
                {time && <div className="text-[#5A6B82] dark:text-slate-400 font-mono text-[11px] truncate">{time}</div>}
              </div>
            )}

            {/* Venue or Meeting Information */}
            {venue && (
              <div className="flex items-start gap-1.5 text-[#5A6B82] dark:text-slate-400">
                <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" aria-hidden="true" />
                <span className="line-clamp-1" title={venue}>
                  {venue}
                </span>
              </div>
            )}

            {/* Capacity (shown ONLY when saved) */}
            {capacity !== null && (
              <div className="flex items-center gap-1.5 text-[#5A6B82] dark:text-slate-400">
                <Users className="w-3.5 h-3.5 text-[#0F7A6E] dark:text-[#66DCCB] shrink-0" aria-hidden="true" />
                <span>
                  Capacity: <strong className="text-[#13243B] dark:text-slate-200 font-mono">{capacity} seats</strong>
                </span>
              </div>
            )}

            {/* Registration Deadline & Availability */}
            <div className="flex items-center justify-between gap-2 pt-1">
              <div className="flex items-center gap-1.5 min-w-0">
                <AlertCircle className={`w-3.5 h-3.5 shrink-0 ${isExpired ? 'text-rose-500' : 'text-amber-500'}`} aria-hidden="true" />
                <span className="text-[#5A6B82] dark:text-slate-400">Deadline:</span>
                <span className={`font-semibold truncate ${isExpired ? 'text-rose-600 dark:text-rose-400 line-through' : 'text-[#13243B] dark:text-slate-200'}`}>
                  {deadline || 'See organizer portal'}
                </span>
              </div>

              <Badge
                variant={
                  isExpired || availability.toLowerCase() === 'closed'
                    ? 'expired'
                    : availability.toLowerCase().includes('fast') || availability.toLowerCase().includes('waitlist')
                    ? 'pending'
                    : 'open'
                }
              >
                {isExpired ? 'Closed' : availability}
              </Badge>
            </div>
          </div>

          {/* Skills Covered Tags */}
          {workshop.skillsCovered && workshop.skillsCovered.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {workshop.skillsCovered.slice(0, 3).map((skill) => (
                <span
                  key={skill}
                  className="px-2 py-0.5 rounded-md bg-[#F0F6FA] dark:bg-[#12243B] text-[#13243B] dark:text-slate-300 text-[11px] font-medium"
                >
                  {skill}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Action Footer */}
      <div className="p-4 sm:p-5 pt-0 mt-1 space-y-2.5">
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
          {onSelectDetails && (
            <button
              type="button"
              onClick={() => onSelectDetails(workshop)}
              className="flex-1 min-h-[44px] md:min-h-[38px] py-2 px-3 rounded-xl border border-[#CBD8E4] dark:border-[#2B4566] bg-white dark:bg-[#0D1B2E] text-[#13243B] dark:text-slate-200 hover:bg-[#F7FAFD] dark:hover:bg-[#12243B] text-[15px] md:text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Info className="w-3.5 h-3.5 text-[#5A6B82]" aria-hidden="true" />
              <span>Details</span>
            </button>
          )}

          {isExpired ? (
            <button
              type="button"
              disabled
              className="flex-1 min-h-[44px] md:min-h-[38px] py-2 px-3 rounded-xl bg-[#F0F6FA] dark:bg-[#12243B] text-[#5A6B82] dark:text-slate-500 text-[15px] md:text-xs font-semibold cursor-not-allowed text-center"
            >
              Registration Closed
            </button>
          ) : !urlCheck.valid ? (
            <button
              type="button"
              onClick={() => setShowDirectWarning(true)}
              className="flex-1 min-h-[44px] md:min-h-[38px] py-2 px-3 rounded-xl bg-[#FFFBEB] dark:bg-amber-950/60 border border-[#FDE68A] dark:border-amber-800 text-[#92400E] dark:text-amber-200 text-[15px] md:text-xs font-semibold text-center cursor-pointer hover:bg-amber-100 transition-colors"
            >
              Link Unavailable
            </button>
          ) : (
            <a
              href={urlCheck.normalizedUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleRegisterClick}
              className="flex-1 min-h-[44px] md:min-h-[38px] py-2 px-3 rounded-xl bg-[#0F7A6E] hover:bg-[#0C655B] text-white text-[15px] md:text-xs font-semibold transition-colors shadow-xs flex items-center justify-center gap-1.5"
            >
              <span>Register Now</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          )}
        </div>

        {/* Official destination & last-checked note */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm md:text-[11px] text-[#5A6B82] dark:text-slate-400 justify-center">
          <span className="inline-flex items-center gap-1 truncate max-w-full">
            <ShieldCheck className="w-3.5 h-3.5 md:w-3 md:h-3 text-[#0F7A6E] dark:text-[#66DCCB] shrink-0" aria-hidden="true" />
            <span className="truncate">
              {urlCheck.valid && urlCheck.domain
                ? `Official portal: ${urlCheck.domain}`
                : 'Direct registration on organizer portal'}
            </span>
          </span>
          {workshop.lastCheckedDate && (
            <span className="font-mono text-sm md:text-[10px] text-[#5A6B82] dark:text-slate-500">
              · Checked {workshop.lastCheckedDate}
            </span>
          )}
          {workshop.certificateInfo && (
            <span className="inline-flex items-center gap-0.5 text-[#0F7A6E] dark:text-[#66DCCB] font-medium">
              · <Award className="w-3.5 h-3.5 md:w-3 md:h-3" aria-hidden="true" /> Cert. info
            </span>
          )}
        </div>
      </div>

      {/* Notice Modal if registration URL is invalid/missing */}
      {showDirectWarning && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
          <div className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-2xl p-5 border border-amber-200 shadow-2xl space-y-3 text-xs">
            <div className="flex items-center justify-between text-amber-600 font-bold">
              <span className="flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4" />
                <span>Registration URL Unavailable</span>
              </span>
              <button
                type="button"
                aria-label="Close notice"
                onClick={() => setShowDirectWarning(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
              A verified external registration URL is not currently available for &quot;{title}&quot;
              {displayHost ? ` (${displayHost})` : ''}. BIO-INEXA does not simulate workshop registrations.
            </p>
            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setShowDirectWarning(false)}
                className="px-4 py-1.5 bg-[#0B2A5B] text-white rounded-lg font-bold cursor-pointer"
              >
                Understood
              </button>
            </div>
          </div>
        </div>
      )}
    </article>
  );
};
