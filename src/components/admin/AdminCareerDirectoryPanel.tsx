import React, { useState, useEffect, useCallback } from 'react';
import {
  CheckCircle2,
  XCircle,
  RefreshCw,
  ExternalLink,
  Building2,
  Plus,
  Trash2,
} from 'lucide-react';
import { adminApi } from '../../services/admin/adminApiClient';
import { careerDirectoryApi } from '../../services/careerDirectory/careerDirectoryApiClient';
import {
  ALLOWED_EMPLOYER_CATEGORIES,
  STATIC_SECTORS,
} from '../../services/careerDirectory/careerDirectoryEngine';
import type {
  EmployerCategory,
  EmployerRecord,
  EmployerSuggestionRecord,
} from '../../types/careerDirectory';

interface AdminCareerDirectoryPanelProps {
  onNotify?: (message: string, type?: 'success' | 'error' | 'info') => void;
}

export const AdminCareerDirectoryPanel: React.FC<AdminCareerDirectoryPanelProps> = ({
  onNotify,
}) => {
  const [subView, setSubView] = useState<'suggestions' | 'employers'>('suggestions');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('pending');
  const [suggestions, setSuggestions] = useState<EmployerSuggestionRecord[]>([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [noteById, setNoteById] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  // Employers quick manager
  const [empSearch, setEmpSearch] = useState('');
  const [employers, setEmployers] = useState<EmployerRecord[]>([]);
  const [totalEmployers, setTotalEmployers] = useState(0);
  const [loadingEmployers, setLoadingEmployers] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newEmp, setNewEmp] = useState({
    name: '',
    category: 'Core Biotechnology' as EmployerCategory,
    sectorId: STATIC_SECTORS[0]?.id || 'sec-biopharma-biologics',
    headquarters: '',
    headquartersState: 'Karnataka',
    officialWebsite: '',
    officialCareersUrl: '',
    description: '',
  });

  const loadSuggestions = useCallback(async () => {
    setLoadingSuggestions(true);
    try {
      const res = await adminApi.getCareerDirectorySuggestions(statusFilter);
      setSuggestions(Array.isArray(res.suggestions) ? (res.suggestions as EmployerSuggestionRecord[]) : []);
    } catch (err: any) {
      onNotify?.(err?.message || 'Unable to load employer suggestions.', 'error');
    } finally {
      setLoadingSuggestions(false);
    }
  }, [statusFilter, onNotify]);

  const loadEmployers = useCallback(async () => {
    setLoadingEmployers(true);
    try {
      const res = await careerDirectoryApi.listEmployers({
        q: empSearch || undefined,
        page: 1,
        limit: 25,
      });
      setEmployers(res.items);
      setTotalEmployers(res.total);
    } catch (err: any) {
      onNotify?.(err?.message || 'Unable to load directory employers.', 'error');
    } finally {
      setLoadingEmployers(false);
    }
  }, [empSearch, onNotify]);

  useEffect(() => {
    if (subView === 'suggestions') loadSuggestions();
    else loadEmployers();
  }, [subView, loadSuggestions, loadEmployers]);

  const handleReview = async (id: string, status: 'approved' | 'rejected', promoteToDirectory: boolean) => {
    setBusyId(id);
    try {
      await adminApi.reviewCareerDirectorySuggestion(
        id,
        status,
        noteById[id] || '',
        promoteToDirectory,
      );
      onNotify?.(
        status === 'approved'
          ? promoteToDirectory
            ? 'Suggestion approved and promoted to the public Career Directory.'
            : 'Suggestion approved.'
          : 'Suggestion rejected.',
        'success',
      );
      await loadSuggestions();
    } catch (err: any) {
      onNotify?.(err?.message || 'Review action failed.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleCreateEmployer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmp.name.trim() || !newEmp.officialWebsite.trim()) {
      onNotify?.('Organization name and official website URL are required.', 'error');
      return;
    }
    const sector = STATIC_SECTORS.find((s) => s.id === newEmp.sectorId);
    const slug = newEmp.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    try {
      await adminApi.saveCareerDirectoryEmployer({
        id: `emp-admin-${Date.now().toString(36)}`,
        slug,
        name: newEmp.name.trim(),
        alternateNames: [],
        category: newEmp.category,
        sectorId: newEmp.sectorId,
        sectorName: sector?.name || 'Biotechnology',
        description: newEmp.description.trim() || `${newEmp.name.trim()} biotechnology organization.`,
        biotechActivities: ['Biotechnology Operations'],
        headquarters: newEmp.headquarters.trim() || 'Bengaluru',
        headquartersState: newEmp.headquartersState.trim() || 'Karnataka',
        verifiedLocations: [
          {
            city: newEmp.headquarters.trim() || 'Bengaluru',
            state: newEmp.headquartersState.trim() || 'Karnataka',
            presenceType: 'Headquarters',
          },
        ],
        commonJobFamilies: ['Research & R&D', 'Quality, Analytical & Regulatory'],
        commonQualifications: ['B.Sc. Biotechnology', 'M.Sc. Biotechnology', 'B.Tech. Biotechnology'],
        usefulSkills: ['Molecular Biology', 'GMP Documentation'],
        officialWebsite: newEmp.officialWebsite.trim(),
        officialCareersUrl: newEmp.officialCareersUrl.trim() || null,
        sourceIds: ['src-01'],
        sourceUrl: newEmp.officialWebsite.trim(),
        verificationStatus: 'Verified',
        lastCheckedDate: new Date().toISOString().slice(0, 10),
        confidenceNotes: 'Added directly via BIO-INEXA Admin Console.',
      });
      onNotify?.(`Added "${newEmp.name.trim()}" to Career Directory.`, 'success');
      setShowAddForm(false);
      setNewEmp({
        name: '',
        category: 'Core Biotechnology',
        sectorId: STATIC_SECTORS[0]?.id || 'sec-biopharma-biologics',
        headquarters: '',
        headquartersState: 'Karnataka',
        officialWebsite: '',
        officialCareersUrl: '',
        description: '',
      });
      await loadEmployers();
    } catch (err: any) {
      onNotify?.(err?.message || 'Unable to save directory employer.', 'error');
    }
  };

  const handleDeleteEmployer = async (emp: EmployerRecord) => {
    try {
      await adminApi.deleteCareerDirectoryEmployer(emp.id);
      onNotify?.(`Removed "${emp.name}" from Career Directory.`, 'info');
      await loadEmployers();
    } catch (err: any) {
      onNotify?.(err?.message || 'Failed to delete employer.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-lg font-bold text-[#0B2A5B] dark:text-white flex items-center gap-2">
            <Building2 className="w-5 h-5 text-[#14A3A0]" />
            <span>India Biotechnology Career Directory Moderation</span>
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            Review community-submitted employer suggestions (pending moderation) and manage verified directory profiles.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSubView('suggestions')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer ${
              subView === 'suggestions'
                ? 'bg-[#0B2A5B] text-white border-[#0B2A5B]'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700'
            }`}
          >
            Employer Suggestions
          </button>
          <button
            type="button"
            onClick={() => setSubView('employers')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer ${
              subView === 'employers'
                ? 'bg-[#0B2A5B] text-white border-[#0B2A5B]'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700'
            }`}
          >
            Directory Employers
          </button>
        </div>
      </div>

      {subView === 'suggestions' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {(['pending', 'approved', 'rejected', 'all'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1 text-xs font-semibold rounded-lg border capitalize cursor-pointer ${
                    statusFilter === st
                      ? 'bg-[#14A3A0] text-white border-[#14A3A0]'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={loadSuggestions}
              disabled={loadingSuggestions}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-slate-300 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingSuggestions ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>

          {suggestions.length === 0 ? (
            <div className="p-8 text-center rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-xs text-slate-500 dark:text-slate-400">
              {loadingSuggestions ? 'Loading suggestions...' : `No ${statusFilter} employer suggestions right now.`}
            </div>
          ) : (
            <div className="space-y-4">
              {suggestions.map((sug) => (
                <div
                  key={sug.id}
                  className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                    <div>
                      <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        <span className="font-semibold uppercase text-[#14A3A0]">{sug.status}</span> · {sug.category} · {sug.headquarters}, {sug.headquartersState}
                      </div>
                      <h3 className="text-base font-bold text-[#0B2A5B] dark:text-white mt-0.5">
                        {sug.organizationName}
                      </h3>
                    </div>
                    <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                      Submitted {sug.createdAt.slice(0, 10)} by {sug.submitterName} ({sug.submitterEmail})
                    </div>
                  </div>

                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{sug.description}</p>

                  <div className="flex flex-wrap items-center gap-4 text-xs">
                    <a
                      href={sug.officialWebsite}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#1F6FB2] dark:text-sky-400 hover:underline"
                    >
                      <span>Website</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    {sug.officialCareersUrl && (
                      <a
                        href={sug.officialCareersUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#1F6FB2] dark:text-sky-400 hover:underline"
                      >
                        <span>Careers Page</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                    {sug.sourceReferenceUrl && (
                      <a
                        href={sug.sourceReferenceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-400 hover:underline"
                      >
                        <span>Source Ref</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>

                  {sug.status === 'pending' ? (
                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                      <input
                        type="text"
                        value={noteById[sug.id] || ''}
                        onChange={(e) => setNoteById((prev) => ({ ...prev, [sug.id]: e.target.value }))}
                        placeholder="Optional editorial review notes..."
                        className="flex-1 px-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                      />
                      <button
                        type="button"
                        disabled={busyId === sug.id}
                        onClick={() => handleReview(sug.id, 'approved', true)}
                        className="inline-flex items-center justify-center gap-1 px-3 py-1.5 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Approve &amp; Publish</span>
                      </button>
                      <button
                        type="button"
                        disabled={busyId === sug.id}
                        onClick={() => handleReview(sug.id, 'rejected', false)}
                        className="inline-flex items-center justify-center gap-1 px-3 py-1.5 text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white rounded-lg cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Reject</span>
                      </button>
                    </div>
                  ) : (
                    sug.adminNotes && (
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
                        Admin Note ({sug.reviewedBy || 'Staff'}): {sug.adminNotes}
                      </div>
                    )
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {subView === 'employers' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <input
              type="text"
              value={empSearch}
              onChange={(e) => setEmpSearch(e.target.value)}
              placeholder="Search directory employers..."
              className="flex-1 max-w-md px-3.5 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
            />
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                {totalEmployers} total
              </span>
              <button
                type="button"
                onClick={() => setShowAddForm((v) => !v)}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-[#0B2A5B] hover:bg-blue-900 text-white rounded-lg cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Employer</span>
              </button>
            </div>
          </div>

          {showAddForm && (
            <form
              onSubmit={handleCreateEmployer}
              className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs"
            >
              <input
                type="text"
                required
                placeholder="Organization Name *"
                value={newEmp.name}
                onChange={(e) => setNewEmp({ ...newEmp, name: e.target.value })}
                className="px-3 py-2 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
              />
              <select
                value={newEmp.category}
                onChange={(e) => setNewEmp({ ...newEmp, category: e.target.value as EmployerCategory })}
                className="px-3 py-2 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
              >
                {ALLOWED_EMPLOYER_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <select
                value={newEmp.sectorId}
                onChange={(e) => setNewEmp({ ...newEmp, sectorId: e.target.value })}
                className="px-3 py-2 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
              >
                {STATIC_SECTORS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
              <input
                type="url"
                required
                placeholder="Official Website URL (https://...) *"
                value={newEmp.officialWebsite}
                onChange={(e) => setNewEmp({ ...newEmp, officialWebsite: e.target.value })}
                className="px-3 py-2 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
              />
              <input
                type="text"
                placeholder="HQ City"
                value={newEmp.headquarters}
                onChange={(e) => setNewEmp({ ...newEmp, headquarters: e.target.value })}
                className="px-3 py-2 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
              />
              <input
                type="text"
                placeholder="HQ State"
                value={newEmp.headquartersState}
                onChange={(e) => setNewEmp({ ...newEmp, headquartersState: e.target.value })}
                className="px-3 py-2 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
              />
              <textarea
                rows={2}
                placeholder="Brief factual description"
                value={newEmp.description}
                onChange={(e) => setNewEmp({ ...newEmp, description: e.target.value })}
                className="sm:col-span-2 px-3 py-2 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
              />
              <div className="sm:col-span-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-3 py-1.5 border border-slate-300 dark:border-slate-700 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-[#14A3A0] text-white font-semibold rounded-lg cursor-pointer"
                >
                  Save to Directory
                </button>
              </div>
            </form>
          )}

          <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900">
            {loadingEmployers ? (
              <div className="p-6 text-xs text-slate-500">Loading directory employers...</div>
            ) : (
              employers.map((emp) => (
                <div key={emp.id} className="p-3.5 flex items-center justify-between gap-4 text-xs">
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white">{emp.name}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {emp.sectorName} · {emp.headquarters}, {emp.headquartersState} · {emp.verificationStatus}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <a
                      href={emp.officialWebsite}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#1F6FB2] dark:text-sky-400 hover:underline"
                    >
                      Site
                    </a>
                    <button
                      type="button"
                      onClick={() => handleDeleteEmployer(emp)}
                      title="Delete employer from directory"
                      aria-label={`Delete ${emp.name}`}
                      className="p-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
