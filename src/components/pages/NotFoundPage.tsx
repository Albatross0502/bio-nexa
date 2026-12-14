import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  AlertTriangle,
  Briefcase,
  Home,
  Search,
  Compass,
  Award,
  ArrowLeft,
} from 'lucide-react';
import { Button } from '../ui';

interface NotFoundPageProps {
  title?: string;
  message?: string;
  requestedResource?: string;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({
  title = 'Page or Opportunity Unavailable',
  message = 'The biotechnology listing, scholarship, or page you requested is no longer available or may have moved.',
  requestedResource,
}) => {
  const { navigate } = useApp();
  const [searchQuery, setSearchQuery] = React.useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/opportunities?q=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/jobs');
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center py-14 px-4 sm:px-6 lg:px-8 animate-fade-in">
      <div className="max-w-2xl w-full text-center space-y-7 bg-white dark:bg-[#0D1B2E] p-7 sm:p-10 rounded-2xl border border-[#E3EAF1] dark:border-[#1E334D] shadow-sm">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#FFFBEB] dark:bg-amber-950/40 border border-[#FDE68A] dark:border-amber-800 text-[#B45309] dark:text-amber-400 mx-auto">
          <AlertTriangle className="w-8 h-8" aria-hidden="true" />
        </div>

        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0F7A6E] dark:text-[#66DCCB]">
            Listing or Page Not Found
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#071D38] dark:text-white tracking-tight">
            {title}
          </h1>
          <p className="text-sm sm:text-base text-[#47586E] dark:text-slate-300 max-w-lg mx-auto leading-relaxed">
            {message}
          </p>
          {requestedResource && (
            <div className="inline-block px-3 py-1 bg-[#F7FAFD] dark:bg-[#12243B] border border-[#E3EAF1] dark:border-[#243B55] rounded-lg text-xs bio-mono text-[#5A6B82] dark:text-slate-300">
              Reference: {requestedResource}
            </div>
          )}
        </div>

        {/* Search Bar for Quick Recovery */}
        <form onSubmit={handleSearch} className="max-w-md mx-auto flex gap-2">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-[#5A6B82] absolute left-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="text"
              aria-label="Search biotechnology jobs, scholarships, or topics"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search biotech jobs, scholarships, or labs..."
              className="w-full min-h-[42px] pl-10 pr-3.5 py-2 text-sm rounded-xl border border-[#CBD8E4] dark:border-[#2B4566] bg-[#F7FAFD] dark:bg-[#12243B] text-[#071D38] dark:text-white placeholder:text-[#5A6B82] focus:outline-none focus:border-[#0F7A6E] focus:ring-2 focus:ring-[#26B7A5]/30"
            />
          </div>
          <Button type="submit" variant="navy" size="md">
            Search
          </Button>
        </form>

        {/* Primary Recovery Actions */}
        <div className="pt-1 flex flex-wrap items-center justify-center gap-3">
          <Button variant="primary" size="md" onClick={() => navigate('/jobs')}>
            <Briefcase className="w-4 h-4" aria-hidden="true" />
            <span>Browse Live Jobs</span>
          </Button>

          <Button variant="secondary" size="md" onClick={() => navigate('/scholarships')}>
            <Award className="w-4 h-4 text-[#0F7A6E]" aria-hidden="true" />
            <span>Scholarships</span>
          </Button>

          <Button variant="secondary" size="md" onClick={() => navigate('/opportunities')}>
            <Compass className="w-4 h-4 text-[#0F7A6E]" aria-hidden="true" />
            <span>All Opportunities</span>
          </Button>

          <Button variant="ghost" size="md" onClick={() => navigate('/')}>
            <Home className="w-4 h-4" aria-hidden="true" />
            <span>Homepage</span>
          </Button>
        </div>

        {/* Helpful Section Links */}
        <div className="pt-5 border-t border-[#E3EAF1] dark:border-[#1E334D] flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-[#5A6B82] dark:text-slate-400">
          <button
            type="button"
            onClick={() => window.history.back()}
            className="inline-flex items-center gap-1 font-semibold text-[#071D38] dark:text-slate-200 hover:text-[#0F7A6E] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Go Back</span>
          </button>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => navigate('/internships')}
            className="hover:text-[#0F7A6E] dark:hover:text-[#66DCCB] hover:underline cursor-pointer"
          >
            Internships
          </button>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => navigate('/workshops')}
            className="hover:text-[#0F7A6E] dark:hover:text-[#66DCCB] hover:underline cursor-pointer"
          >
            Workshops
          </button>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => navigate('/courses')}
            className="hover:text-[#0F7A6E] dark:hover:text-[#66DCCB] hover:underline cursor-pointer"
          >
            Courses
          </button>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => navigate('/contact')}
            className="hover:text-[#0F7A6E] dark:hover:text-[#66DCCB] hover:underline cursor-pointer"
          >
            Contact Support
          </button>
        </div>
      </div>
    </div>
  );
};
