import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  YOUTUBE_COURSES_LIBRARY,
  YOUTUBE_COURSE_SUBJECTS,
  computeCourseProgress,
  computeLibraryProgress,
  filterYouTubeCourses,
} from './youtubeCoursesLibrary';

describe('youtubeCoursesLibrary (Phase 6: 15-Subject Biotechnology Learning Library)', () => {
  it('contains all 15 required biotechnology courses with unique slugs and subjects', () => {
    assert.equal(YOUTUBE_COURSES_LIBRARY.length, 15);
    assert.equal(YOUTUBE_COURSE_SUBJECTS.length, 15);

    const subjects = new Set(YOUTUBE_COURSES_LIBRARY.map((c) => c.subject));
    for (const requiredSubject of YOUTUBE_COURSE_SUBJECTS) {
      assert.ok(subjects.has(requiredSubject), `Missing required subject: ${requiredSubject}`);
    }
  });

  it('uses valid unique 11-character YouTube video IDs and official watch URLs across all chapters', () => {
    const seenVideoIds = new Set<string>();
    const youtubeIdRegex = /^[a-zA-Z0-9_-]{11}$/;

    for (const course of YOUTUBE_COURSES_LIBRARY) {
      assert.ok(course.lessons.length >= 3, `${course.title} should have at least 3 structured chapters`);
      for (const lesson of course.lessons) {
        assert.match(lesson.videoId, youtubeIdRegex, `Invalid YouTube ID: ${lesson.videoId}`);
        assert.ok(!seenVideoIds.has(lesson.videoId), `Duplicate YouTube ID found: ${lesson.videoId}`);
        seenVideoIds.add(lesson.videoId);
        assert.equal(lesson.watchUrl, `https://www.youtube.com/watch?v=${lesson.videoId}`);
        assert.equal(lesson.thumbnailUrl, `https://i.ytimg.com/vi/${lesson.videoId}/hqdefault.jpg`);
        assert.ok(lesson.channelName.trim().length > 0);
      }
    }
  });

  it('filters courses by subject, difficulty, and keyword search accurately', () => {
    const bioinfo = filterYouTubeCourses(YOUTUBE_COURSES_LIBRARY, { subject: 'Bioinformatics' });
    assert.equal(bioinfo.length, 1);
    assert.equal(bioinfo[0].slug, 'bioinformatics');

    const advanced = filterYouTubeCourses(YOUTUBE_COURSES_LIBRARY, { difficulty: 'Advanced' });
    assert.ok(advanced.length >= 3);
    assert.ok(advanced.every((c) => c.difficulty === 'Advanced'));

    const crisprSearch = filterYouTubeCourses(YOUTUBE_COURSES_LIBRARY, { search: 'CRISPR' });
    assert.ok(crisprSearch.some((c) => c.slug === 'genetic-engineering'));
  });

  it('computes per-course and overall library progress accurately', () => {
    const firstCourse = YOUTUBE_COURSES_LIBRARY[0];
    const partial = computeCourseProgress(firstCourse, [firstCourse.lessons[0].id]);
    assert.equal(partial.completedCount, 1);
    assert.equal(partial.totalCount, 3);
    assert.equal(partial.percent, 33);

    const fullIds = firstCourse.lessons.map((l) => l.id);
    const full = computeCourseProgress(firstCourse, fullIds);
    assert.equal(full.percent, 100);

    const overall = computeLibraryProgress(YOUTUBE_COURSES_LIBRARY, fullIds);
    assert.equal(overall.completedCourses, 1);
    assert.equal(overall.totalCourses, 15);
    assert.equal(overall.completedLessons, 3);
    assert.equal(overall.totalLessons, 45);
  });
});
