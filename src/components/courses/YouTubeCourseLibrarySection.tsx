import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Circle,
  ExternalLink,
  GraduationCap,
  Layers,
  Play,
  PlayCircle,
  RotateCcw,
  ShieldCheck,
  Tv,
  X,
} from 'lucide-react';
import {
  YOUTUBE_COURSES_LIBRARY,
  YOUTUBE_COURSE_SUBJECTS,
  computeCourseProgress,
  computeLibraryProgress,
  filterYouTubeCourses,
  loadCompletedLessonIds,
  saveCompletedLessonIds,
  type CourseDifficulty,
  type YouTubeCourse,
  type YouTubeCourseLesson,
} from '../../data/youtubeCoursesLibrary';
import {
  PRIVACY_CONSENT_EVENT,
  canLoadExternalEmbeds,
  readPrivacyConsent,
  savePrivacyConsent,
  toPrivacyEnhancedYouTubeUrl,
} from '../../services/legal/legalCompliance';
import { Badge, Button, EmptyState, SearchField } from '../ui';

interface YouTubeCourseLibrarySectionProps {
  initialSubject?: string;
}

const DIFFICULTY_BADGE_STYLES: Record<CourseDifficulty, string> = {
  Beginner: 'bg-[#E6F6F3] dark:bg-teal-950/60 text-[#0F514A] dark:text-[#66DCCB] border-[#BDE7DF] dark:border-teal-800',
  Intermediate: 'bg-[#EDF6FF] dark:bg-sky-950/60 text-[#071D38] dark:text-sky-200 border-[#CFE5FC] dark:border-sky-800',
  Advanced: 'bg-[#FEF3C7] dark:bg-amber-950/50 text-[#92400E] dark:text-amber-300 border-[#FDE68A] dark:border-amber-800',
};

export const YouTubeCourseLibrarySection: React.FC<YouTubeCourseLibrarySectionProps> = ({
  initialSubject,
}) => {
  const [search, setSearch] = useState('');
  const [subjectFilter, setSubjectFilter] = useState<string>(initialSubject || 'all');
  const [difficultyFilter, setDifficultyFilter] = useState<'all' | CourseDifficulty>('all');

  const [activeCourse, setActiveCourse] = useState<YouTubeCourse | null>(null);
  const [activeLesson, setActiveLesson] = useState<YouTubeCourseLesson | null>(null);
  const [completedLessonIds, setCompletedLessonIds] = useState<string[]>(() => loadCompletedLessonIds());
  const [externalEmbedsAllowed, setExternalEmbedsAllowed] = useState<boolean>(() =>
    canLoadExternalEmbeds()
  );
  const [unlockedVideoIds, setUnlockedVideoIds] = useState<Record<string, boolean>>({});
  const [brokenThumbs, setBrokenThumbs] = useState<Record<string, boolean>>({});

  const playerSectionRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (initialSubject) {
      const matchedSubject = YOUTUBE_COURSE_SUBJECTS.find(
        (s) => s.toLowerCase() === initialSubject.toLowerCase()
      );
      if (matchedSubject) {
        setSubjectFilter(matchedSubject);
      }
    }
  }, [initialSubject]);

  useEffect(() => {
    const syncConsent = () => setExternalEmbedsAllowed(canLoadExternalEmbeds());
    window.addEventListener(PRIVACY_CONSENT_EVENT, syncConsent);
    return () => window.removeEventListener(PRIVACY_CONSENT_EVENT, syncConsent);
  }, []);

  const filteredCourses = useMemo(
    () =>
      filterYouTubeCourses(YOUTUBE_COURSES_LIBRARY, {
        search,
        subject: subjectFilter,
        difficulty: difficultyFilter,
      }),
    [search, subjectFilter, difficultyFilter]
  );

  const libraryProgress = useMemo(
    () => computeLibraryProgress(YOUTUBE_COURSES_LIBRARY, completedLessonIds),
    [completedLessonIds]
  );

  const hasActiveFilters =
    Boolean(search.trim()) || subjectFilter !== 'all' || difficultyFilter !== 'all';

  const resetFilters = () => {
    setSearch('');
    setSubjectFilter('all');
    setDifficultyFilter('all');
  };

  const openCoursePlayer = (course: YouTubeCourse, lesson?: YouTubeCourseLesson) => {
    setActiveCourse(course);
    setActiveLesson(lesson || course.lessons[0]);
    setTimeout(() => {
      playerSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const toggleLessonComplete = (lessonId: string) => {
    setCompletedLessonIds((prev) => {
      const next = prev.includes(lessonId)
        ? prev.filter((id) => id !== lessonId)
        : [...prev, lessonId];
      saveCompletedLessonIds(next);
      return next;
    });
  };

  const enableYouTubeEmbedsGlobally = () => {
    const current = readPrivacyConsent();
    savePrivacyConsent(current?.optionalTelemetry ?? false, undefined, true);
    setExternalEmbedsAllowed(true);
  };

  const activeCourseProgress = activeCourse
    ? computeCourseProgress(activeCourse, completedLessonIds)
    : null;

  const isPlayerAllowedForLesson =
    activeLesson && (externalEmbedsAllowed || Boolean(unlockedVideoIds[activeLesson.videoId]));

  return (
    <section
      aria-label="Structured Biotechnology Video Courses"
      className="space-y-6"
      data-testid="youtube-course-library"
    >
      {/* Library Header + Personal Progress Summary */}
      <div className="bg-white dark:bg-[#0D1B2E] rounded-2xl border border-[#E3EAF1] dark:border-[#1E334D] p-5 sm:p-6 shadow-[0_1px_2px_rgba(7,29,56,0.04)] space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0F7A6E] dark:text-[#66DCCB]">
              <Tv className="w-4 h-4" aria-hidden="true" />
              <span>15 Core Biotechnology Subjects · 45 Verified Educational Lectures</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#071D38] dark:text-white tracking-tight">
              Structured Biotechnology Video Learning Library
            </h2>
            <p className="text-xs sm:text-sm text-[#5A6B82] dark:text-slate-300 leading-relaxed">
              Learn chapter-by-chapter through curated, publicly accessible YouTube lectures from NPTEL (IIT), Amoeba Sisters, Professor Dave Explains, Bozeman Science, CrashCourse, and Illumina. Progress is saved automatically in your browser.
            </p>
          </div>

          {/* Local Progress Summary Card */}
          <div className="p-4 rounded-xl bg-[#F7FAFD] dark:bg-[#12243B] border border-[#E3EAF1] dark:border-[#1E334D] min-w-[240px] space-y-2 shrink-0">
            <div className="flex items-center justify-between text-xs font-semibold text-[#071D38] dark:text-white">
              <span>Your Learning Progress</span>
              <span className="font-mono tabular-nums text-[#0F7A6E] dark:text-[#66DCCB]">
                {libraryProgress.overallPercent}%
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-[#E3EAF1] dark:bg-[#1E334D] overflow-hidden">
              <div
                className="h-full bg-[#0F7A6E] transition-all duration-300"
                style={{ width: `${libraryProgress.overallPercent}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-[#5A6B82] dark:text-slate-400">
              <span>
                <strong className="font-mono text-[#071D38] dark:text-slate-200">
                  {libraryProgress.completedLessons}/{libraryProgress.totalLessons}
                </strong>{' '}
                lessons done
              </span>
              <span>
                <strong className="font-mono text-[#071D38] dark:text-slate-200">
                  {libraryProgress.completedCourses}/{libraryProgress.totalCourses}
                </strong>{' '}
                courses
              </span>
            </div>
          </div>
        </div>

        {/* Search + Subject + Difficulty Filters */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-4 border-t border-[#E3EAF1] dark:border-[#1E334D]">
          <div className="md:col-span-5">
            <SearchField
              id="youtube-library-search"
              value={search}
              onChange={setSearch}
              placeholder="Search topics (PCR, CRISPR, BLAST, ELISA, RNA-Seq, NPTEL)..."
              ariaLabel="Search video courses"
            />
          </div>

          <div className="md:col-span-4">
            <select
              aria-label="Filter video courses by subject"
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className="w-full min-h-[44px] px-3 py-2 text-xs font-medium rounded-xl border border-[#CBD8E4] dark:border-[#2B4566] bg-[#F7FAFD] dark:bg-[#12243B] text-[#13243B] dark:text-slate-100 focus:outline-none focus:border-[#0F7A6E]"
            >
              <option value="all">All 15 Biotechnology Subjects</option>
              {YOUTUBE_COURSE_SUBJECTS.map((subj) => (
                <option key={subj} value={subj}>
                  {subj}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3 flex items-center gap-2">
            <select
              aria-label="Filter video courses by difficulty"
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value as 'all' | CourseDifficulty)}
              className="flex-1 min-h-[44px] px-3 py-2 text-xs font-medium rounded-xl border border-[#CBD8E4] dark:border-[#2B4566] bg-[#F7FAFD] dark:bg-[#12243B] text-[#13243B] dark:text-slate-100 focus:outline-none focus:border-[#0F7A6E]"
            >
              <option value="all">All Difficulty Levels</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>

            {hasActiveFilters && (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={resetFilters}
                leadingIcon={<RotateCcw className="w-3.5 h-3.5" />}
                className="min-h-[44px] shrink-0"
              >
                Reset
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Interactive Course Player Drawer / Panel */}
      {activeCourse && activeLesson && (
        <div
          ref={playerSectionRef}
          className="bg-white dark:bg-[#0D1B2E] rounded-2xl border-2 border-[#0F7A6E]/50 shadow-[0_12px_32px_rgba(7,29,56,0.1)] overflow-hidden"
          data-testid="active-youtube-course-player"
        >
          {/* Player Top Bar */}
          <div className="px-5 py-4 bg-[#071D38] text-white flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#66DCCB] font-semibold">
                <span>{activeCourse.subject}</span>
                <span aria-hidden="true">·</span>
                <span>{activeCourse.difficulty}</span>
                <span aria-hidden="true">·</span>
                <span>{activeCourse.language}</span>
                {activeCourseProgress && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">
                      {activeCourseProgress.completedCount}/{activeCourseProgress.totalCount} Completed ({activeCourseProgress.percent}%)
                    </span>
                  </>
                )}
              </div>
              <h3 className="text-base sm:text-lg font-extrabold truncate">
                Chapter {activeLesson.chapterNumber}: {activeLesson.title}
              </h3>
            </div>

            <button
              type="button"
              onClick={() => {
                setActiveCourse(null);
                setActiveLesson(null);
              }}
              aria-label="Close course video player"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
              <span>Close Player</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Video Stage */}
            <div className="lg:col-span-8 p-5 space-y-4">
              <div className="aspect-video w-full rounded-xl overflow-hidden bg-slate-950 border border-[#E3EAF1] dark:border-[#1E334D] relative">
                {isPlayerAllowedForLesson ? (
                  <iframe
                    key={activeLesson.videoId}
                    src={toPrivacyEnhancedYouTubeUrl(
                      `https://www.youtube.com/embed/${activeLesson.videoId}`
                    )}
                    title={`${activeCourse.title} — ${activeLesson.title}`}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    referrerPolicy="strict-origin-when-cross-origin"
                  />
                ) : (
                  <div className="w-full h-full relative flex items-center justify-center">
                    <img
                      src={activeLesson.thumbnailUrl}
                      alt={activeLesson.title}
                      className="w-full h-full object-cover opacity-35"
                    />
                    <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-white space-y-3 bg-[#071D38]/70">
                      <PlayCircle className="w-12 h-12 text-[#66DCCB]" aria-hidden="true" />
                      <div className="space-y-1 max-w-md">
                        <p className="text-sm font-bold">{activeLesson.title}</p>
                        <p className="text-xs text-slate-200 leading-relaxed">
                          Privacy-enhanced YouTube embed ({activeLesson.channelName}). Load this video inside BIO-INEXA or open directly on YouTube.
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() =>
                            setUnlockedVideoIds((prev) => ({
                              ...prev,
                              [activeLesson.videoId]: true,
                            }))
                          }
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F7A6E] hover:bg-[#0C655B] text-white text-xs font-bold cursor-pointer"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                          <span>Play Embedded Video</span>
                        </button>
                        <button
                          type="button"
                          onClick={enableYouTubeEmbedsGlobally}
                          className="px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold cursor-pointer"
                        >
                          Always Allow YouTube Embeds
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Lesson Metadata + Completion Action + Source Attribution */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                <div className="space-y-1">
                  <div className="text-xs font-semibold text-[#0F7A6E] dark:text-[#66DCCB]">
                    YouTube Channel: {activeLesson.channelName}
                  </div>
                  <p className="text-xs sm:text-sm text-[#47586E] dark:text-slate-300 leading-relaxed">
                    {activeLesson.topicSummary}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleLessonComplete(activeLesson.id)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer min-h-[38px] ${
                      completedLessonIds.includes(activeLesson.id)
                        ? 'bg-[#E6F6F3] dark:bg-teal-950/60 border-[#0F7A6E] text-[#0F514A] dark:text-[#66DCCB]'
                        : 'bg-[#071D38] text-white border-[#071D38] hover:bg-[#0F2F54]'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>
                      {completedLessonIds.includes(activeLesson.id)
                        ? 'Lesson Completed'
                        : 'Mark Lesson Complete'}
                    </span>
                  </button>

                  <a
                    href={activeLesson.watchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#CBD8E4] dark:border-[#2B4566] text-xs font-semibold text-[#13243B] dark:text-slate-200 hover:border-[#0F7A6E] hover:text-[#0F7A6E] transition-colors min-h-[38px]"
                  >
                    <span>Watch on YouTube</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>

            {/* Chapter-wise Navigation Sidebar */}
            <aside className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-[#E3EAF1] dark:border-[#1E334D] bg-[#F7FAFD] dark:bg-[#102036] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#071D38] dark:text-sky-200 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-[#0F7A6E]" />
                  <span>Course Chapters ({activeCourse.lessons.length})</span>
                </h4>
                <span className="text-[11px] font-mono text-[#5A6B82] dark:text-slate-400">
                  Verified {activeCourse.verifiedDate}
                </span>
              </div>

              <div className="space-y-2">
                {activeCourse.lessons.map((lesson) => {
                  const isCurrent = lesson.id === activeLesson.id;
                  const isDone = completedLessonIds.includes(lesson.id);
                  return (
                    <div
                      key={lesson.id}
                      className={`rounded-xl border p-3 transition-colors ${
                        isCurrent
                          ? 'bg-white dark:bg-[#0D1B2E] border-[#0F7A6E] shadow-xs'
                          : 'bg-white/70 dark:bg-[#0D1B2E]/60 border-[#E3EAF1] dark:border-[#1E334D] hover:border-[#26B7A5]'
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <button
                          type="button"
                          onClick={() => toggleLessonComplete(lesson.id)}
                          aria-label={
                            isDone
                              ? `Mark chapter ${lesson.chapterNumber} incomplete`
                              : `Mark chapter ${lesson.chapterNumber} complete`
                          }
                          className="mt-0.5 shrink-0 cursor-pointer text-[#0F7A6E] dark:text-[#66DCCB]"
                        >
                          {isDone ? (
                            <CheckCircle2 className="w-4 h-4" />
                          ) : (
                            <Circle className="w-4 h-4 text-[#94A3B8]" />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => setActiveLesson(lesson)}
                          className="text-left flex-1 min-w-0 cursor-pointer space-y-0.5"
                        >
                          <div className="text-[11px] font-semibold text-[#5A6B82] dark:text-slate-400">
                            Chapter {lesson.chapterNumber} · {lesson.channelName}
                          </div>
                          <div
                            className={`text-xs font-bold leading-snug ${
                              isCurrent
                                ? 'text-[#0F7A6E] dark:text-[#66DCCB]'
                                : 'text-[#071D38] dark:text-slate-100'
                            }`}
                          >
                            {lesson.title}
                          </div>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="pt-2 border-t border-[#E3EAF1] dark:border-[#1E334D] text-[11px] text-[#5A6B82] dark:text-slate-400 flex items-start gap-1.5 leading-relaxed">
                <ShieldCheck className="w-3.5 h-3.5 text-[#0F7A6E] shrink-0 mt-0.5" />
                <span>
                  Original video copyright belongs to each respective YouTube educator. BIO-INEXA embeds public educational lectures for structured self-study.
                </span>
              </div>
            </aside>
          </div>
        </div>
      )}

      {/* 15-Course Grid */}
      {filteredCourses.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="w-6 h-6" />}
          title="No video courses match your filter"
          description="Try clearing the search query or switching to All 15 Biotechnology Subjects."
          actionLabel="Show All 15 Courses"
          onAction={resetFilters}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredCourses.map((course) => {
            const prog = computeCourseProgress(course, completedLessonIds);
            const isActive = activeCourse?.id === course.id;
            const thumbFailed = Boolean(brokenThumbs[course.id]);

            return (
              <article
                key={course.id}
                className={`group bg-white dark:bg-[#0D1B2E] rounded-2xl border transition-all duration-200 flex flex-col justify-between overflow-hidden shadow-[0_1px_2px_rgba(7,29,56,0.04)] hover:shadow-[0_10px_28px_rgba(7,29,56,0.09)] ${
                  isActive
                    ? 'border-[#0F7A6E] ring-1 ring-[#0F7A6E]/30'
                    : 'border-[#E3EAF1] dark:border-[#1E334D] hover:border-[#26B7A5]/70'
                }`}
              >
                <div>
                  {/* Real YouTube Thumbnail */}
                  <button
                    type="button"
                    onClick={() => openCoursePlayer(course)}
                    className="relative block w-full aspect-video overflow-hidden bg-gradient-to-br from-[#071D38] via-[#12385A] to-[#0F7A6E] cursor-pointer text-left"
                  >
                    {!thumbFailed ? (
                      <img
                        src={course.thumbnailUrl}
                        alt={`${course.title} — biotechnology video course`}
                        onError={() =>
                          setBrokenThumbs((prev) => ({ ...prev, [course.id]: true }))
                        }
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                        decoding="async"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-white/90 p-4">
                        <GraduationCap className="w-9 h-9 text-[#66DCCB] mb-2" />
                        <span className="text-xs font-bold">{course.subject}</span>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#071D38]/85 via-[#071D38]/20 to-transparent" />

                    {/* Play Overlay */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="w-12 h-12 rounded-full bg-[#071D38]/80 group-hover:bg-[#0F7A6E] text-white flex items-center justify-center shadow-lg transition-colors">
                        <Play className="w-5 h-5 fill-current ml-0.5" />
                      </span>
                    </div>

                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${DIFFICULTY_BADGE_STYLES[course.difficulty]}`}
                      >
                        {course.difficulty}
                      </span>
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#071D38]/85 text-white backdrop-blur-xs">
                        {course.lessons.length} Chapters · {course.language}
                      </span>
                    </div>

                    {prog.completedCount > 0 && (
                      <div className="absolute bottom-2.5 left-3 right-3">
                        <div className="flex items-center justify-between text-[10px] font-bold text-white mb-1">
                          <span>Progress</span>
                          <span className="font-mono">{prog.percent}%</span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-white/25 overflow-hidden">
                          <div
                            className="h-full bg-[#66DCCB]"
                            style={{ width: `${prog.percent}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </button>

                  {/* Body */}
                  <div className="p-5 space-y-2.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant="verified">{course.subject}</Badge>
                      {prog.percent === 100 && <Badge variant="open">Completed</Badge>}
                    </div>

                    <h3 className="text-base font-bold text-[#071D38] dark:text-white leading-snug">
                      <button
                        type="button"
                        onClick={() => openCoursePlayer(course)}
                        className="text-left hover:text-[#0F7A6E] dark:hover:text-[#66DCCB] transition-colors cursor-pointer"
                      >
                        {course.title}
                      </button>
                    </h3>

                    <p className="text-xs text-[#5A6B82] dark:text-slate-300 leading-relaxed line-clamp-2">
                      {course.description}
                    </p>

                    <div className="text-[11px] text-[#5A6B82] dark:text-slate-400 pt-1">
                      <strong className="text-[#13243B] dark:text-slate-200">Educators:</strong>{' '}
                      {course.primaryChannel}
                    </div>
                  </div>
                </div>

                {/* Footer Actions */}
                <div className="px-5 pb-5 pt-2 flex items-center justify-between gap-2 border-t border-[#E3EAF1] dark:border-[#1E334D]">
                  <Button
                    type="button"
                    variant="navy"
                    size="sm"
                    onClick={() => openCoursePlayer(course)}
                    leadingIcon={<PlayCircle className="w-3.5 h-3.5" />}
                  >
                    {prog.completedCount > 0 ? 'Continue Course' : 'Start Learning'}
                  </Button>

                  <a
                    href={course.lessons[0].watchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F7A6E] dark:text-[#66DCCB] hover:underline"
                  >
                    <span>YouTube</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
