import React, { useState, useEffect } from 'react';
import { X, Building2, CheckCircle2, AlertCircle } from 'lucide-react';
import {
  ALLOWED_EMPLOYER_CATEGORIES,
  STATIC_SECTORS,
  validateEmployerSuggestionInput,
} from '../../services/careerDirectory/careerDirectoryEngine';
import { careerDirectoryApi } from '../../services/careerDirectory/careerDirectoryApiClient';
import type { EmployerCategory } from '../../types/careerDirectory';

interface SuggestEmployerModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultSectorId?: string;
}

const INDIAN_STATES = [
  'Andhra Pradesh',
  'Assam',
  'Bihar',
  'Chandigarh',
  'Chhattisgarh',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu & Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Nagaland',
  'Odisha',
  'Puducherry',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
];

export const SuggestEmployerModal: React.FC<SuggestEmployerModalProps> = ({
  isOpen,
  onClose,
  defaultSectorId,
}) => {
  const [organizationName, setOrganizationName] = useState('');
  const [category, setCategory] = useState<EmployerCategory>('Core Biotechnology');
  const [sectorId, setSectorId] = useState(defaultSectorId || STATIC_SECTORS[0]?.id || 'sec-biopharma-biologics');
  const [headquarters, setHeadquarters] = useState('');
  const [headquartersState, setHeadquartersState] = useState('Karnataka');
  const [officialWebsite, setOfficialWebsite] = useState('');
  const [officialCareersUrl, setOfficialCareersUrl] = useState('');
  const [description, setDescription] = useState('');
  const [biotechActivities, setBiotechActivities] = useState('');
  const [submitterName, setSubmitterName] = useState('');
  const [submitterEmail, setSubmitterEmail] = useState('');
  const [sourceReferenceUrl, setSourceReferenceUrl] = useState('');
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [submittedRef, setSubmittedRef] = useState<{ id: string; message: string } | null>(null);

  useEffect(() => {
    if (defaultSectorId) setSectorId(defaultSectorId);
  }, [defaultSectorId]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const resetForm = () => {
    setOrganizationName('');
    setHeadquarters('');
    setOfficialWebsite('');
    setOfficialCareersUrl('');
    setDescription('');
    setBiotechActivities('');
    setSubmitterName('');
    setSubmitterEmail('');
    setSourceReferenceUrl('');
    setNotes('');
    setErrors([]);
    setSubmittedRef(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors([]);

    const validation = validateEmployerSuggestionInput({
      organizationName,
      category,
      sectorId,
      headquarters,
      headquartersState,
      officialWebsite,
      officialCareersUrl: officialCareersUrl || undefined,
      description,
      biotechActivities: biotechActivities || undefined,
      submitterName,
      submitterEmail,
      sourceReferenceUrl: sourceReferenceUrl || undefined,
      notes: notes || undefined,
    });

    if (!validation.valid || !validation.sanitized) {
      setErrors(validation.errors);
      return;
    }

    setSubmitting(true);
    try {
      const res = await careerDirectoryApi.submitEmployerSuggestion(validation.sanitized);
      setSubmittedRef({ id: res.id, message: res.message });
    } catch (err: any) {
      setErrors([err?.message || 'Unable to submit suggestion right now. Please try again.']);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="suggest-employer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden my-8">
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-[#0B2A5B] dark:text-sky-300">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h2
                id="suggest-employer-title"
                className="text-lg font-bold text-[#0B2A5B] dark:text-white"
              >
                Suggest a Biotechnology Employer or Institute
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                All submissions enter editorial verification (pending status) before appearing in the public directory.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 max-h-[78vh] overflow-y-auto">
          {submittedRef ? (
            <div className="py-6 text-center space-y-4">
              <CheckCircle2 className="w-11 h-11 text-emerald-600 dark:text-emerald-400 mx-auto" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Suggestion Received for Editorial Review
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto">
                {submittedRef.message}
              </p>
              <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                Reference ID: {submittedRef.id} · Status: pending
              </p>
              <div className="pt-2 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2 text-xs font-semibold text-[#0B2A5B] dark:text-sky-300 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Suggest Another
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2 text-xs font-semibold bg-[#0B2A5B] hover:bg-blue-900 text-white rounded-lg cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {errors.length > 0 && (
                <div
                  role="alert"
                  className="p-3.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-800 dark:text-rose-200 space-y-1"
                >
                  <div className="flex items-center gap-1.5 font-semibold">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>Please review the highlighted fields:</span>
                  </div>
                  <ul className="list-disc pl-5 space-y-0.5">
                    {errors.map((err, i) => (
                      <li key={i}>{err}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="sug-org-name"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                  >
                    Official Organization Name *
                  </label>
                  <input
                    id="sug-org-name"
                    type="text"
                    required
                    value={organizationName}
                    onChange={(e) => setOrganizationName(e.target.value)}
                    placeholder="e.g., Institute of Genomics and Integrative Biology (CSIR-IGIB)"
                    className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:border-[#14A3A0]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="sug-category"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                  >
                    Organization Category *
                  </label>
                  <select
                    id="sug-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as EmployerCategory)}
                    className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:border-[#14A3A0]"
                  >
                    {ALLOWED_EMPLOYER_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="sug-sector"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                  >
                    Primary Sector *
                  </label>
                  <select
                    id="sug-sector"
                    value={sectorId}
                    onChange={(e) => setSectorId(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:border-[#14A3A0]"
                  >
                    {STATIC_SECTORS.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="sug-city"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                  >
                    Headquarters City *
                  </label>
                  <input
                    id="sug-city"
                    type="text"
                    required
                    value={headquarters}
                    onChange={(e) => setHeadquarters(e.target.value)}
                    placeholder="e.g., Bengaluru, Hyderabad, Pune"
                    className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:border-[#14A3A0]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="sug-state"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                  >
                    State / UT *
                  </label>
                  <select
                    id="sug-state"
                    value={headquartersState}
                    onChange={(e) => setHeadquartersState(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:border-[#14A3A0]"
                  >
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="sug-website"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                  >
                    Official Website URL *
                  </label>
                  <input
                    id="sug-website"
                    type="url"
                    required
                    value={officialWebsite}
                    onChange={(e) => setOfficialWebsite(e.target.value)}
                    placeholder="https://example.org"
                    className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:border-[#14A3A0]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="sug-careers"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                  >
                    Official Careers Page (Optional)
                  </label>
                  <input
                    id="sug-careers"
                    type="url"
                    value={officialCareersUrl}
                    onChange={(e) => setOfficialCareersUrl(e.target.value)}
                    placeholder="https://example.org/careers"
                    className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:border-[#14A3A0]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="sug-desc"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                  >
                    Factual Organization Description * (min. 20 characters)
                  </label>
                  <textarea
                    id="sug-desc"
                    rows={3}
                    required
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe the organization's biotechnology products, research focus, or scientific services..."
                    className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:border-[#14A3A0]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="sug-activities"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                  >
                    Key Biotech Activities (Optional, comma-separated)
                  </label>
                  <input
                    id="sug-activities"
                    type="text"
                    value={biotechActivities}
                    onChange={(e) => setBiotechActivities(e.target.value)}
                    placeholder="e.g., Biosimilars R&D, Molecular Diagnostics, GMP Bioprocessing"
                    className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:border-[#14A3A0]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="sug-name"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                  >
                    Your Name *
                  </label>
                  <input
                    id="sug-name"
                    type="text"
                    required
                    value={submitterName}
                    onChange={(e) => setSubmitterName(e.target.value)}
                    placeholder="Full name"
                    className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:border-[#14A3A0]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="sug-email"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                  >
                    Your Contact Email *
                  </label>
                  <input
                    id="sug-email"
                    type="email"
                    required
                    value={submitterEmail}
                    onChange={(e) => setSubmitterEmail(e.target.value)}
                    placeholder="you@domain.org"
                    className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:border-[#14A3A0]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="sug-source"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                  >
                    Source Reference URL (Optional)
                  </label>
                  <input
                    id="sug-source"
                    type="url"
                    value={sourceReferenceUrl}
                    onChange={(e) => setSourceReferenceUrl(e.target.value)}
                    placeholder="Official about page, BIRAC directory, or press release URL"
                    className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:border-[#14A3A0]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="sug-notes"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                  >
                    Additional Notes (Optional)
                  </label>
                  <input
                    id="sug-notes"
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Any verified manufacturing or R&D centre locations"
                    className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:border-[#14A3A0]"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Directory entries represent verified industry organizations — not guaranteed live vacancies.
                </p>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-5 py-2 text-xs font-semibold bg-[#0B2A5B] hover:bg-blue-900 disabled:opacity-50 text-white rounded-lg cursor-pointer"
                  >
                    {submitting ? 'Submitting...' : 'Submit for Editorial Review'}
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
