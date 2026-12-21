import React, { useMemo, useState } from 'react';
import { ExternalLink, Plus, Save, Search } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SERVICE_DIVISIONS } from '../../data/serviceCatalog';
import { auth } from '../../firebase/config';
import { recordAuditLog, saveServiceOverride } from '../../firebase/repository';
import type { DivisionId, ServiceItem, ServiceSourceType, ServiceStatus } from '../../types/domain';
import { filterServices } from '../../utils/catalogHelpers';
import { getAdminBearerHeader } from '../../utils/emailClient';
import { sanitizeSlug } from '../../utils/validation';

interface ServicesManagerProps {
  canEdit: boolean;
}

const EMPTY_DRAFT = (): ServiceItem => ({
  id: '',
  slug: '',
  divisionId: 'accounting-bookkeeping',
  sourceType: 'proposed',
  status: 'draft',
  regulated: false,
  featured: false,
  displayOrder: 100,
  imageUrl: '',
  titleEn: '',
  titleAr: '',
  summaryEn: '',
  summaryAr: '',
  introEn: '',
  introAr: '',
  challengesEn: [],
  challengesAr: [],
  approachEn: '',
  approachAr: '',
  scopeEn: [],
  scopeAr: [],
  benefitsEn: [],
  benefitsAr: [],
  relatedServiceIds: [],
  seoTitleEn: '',
  seoTitleAr: '',
  seoDescriptionEn: '',
  seoDescriptionAr: '',
  updatedAt: new Date().toISOString(),
});

export function ServicesManager({ canEdit }: ServicesManagerProps) {
  const { locale, services, applyServiceOverrideLocal, navigate } = useApp();
  const [divisionFilter, setDivisionFilter] = useState<DivisionId | 'all'>('all');
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<ServiceItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');

  const filtered = useMemo(
    () => filterServices(services, { divisionId: divisionFilter, query }),
    [services, divisionFilter, query]
  );

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !canEdit) return;
    setFeedback('');

    const slug = sanitizeSlug(editing.slug || editing.titleEn);
    const id = editing.id || slug;
    if (!id || !editing.titleEn.trim() || !editing.titleAr.trim()) {
      setFeedback('English title, Arabic title, and valid slug are required.');
      return;
    }

    const toSave: ServiceItem = {
      ...editing,
      id,
      slug,
      updatedAt: new Date().toISOString(),
    };

    setSaving(true);
    try {
      const headers = await getAdminBearerHeader();
      const res = await fetch('/api/admin/services', {
        method: 'PUT',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify(toSave),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFeedback(data?.error || (locale === 'ar' ? 'تعذر حفظ الخدمة.' : 'Could not save service.'));
        return;
      }
      const saved = (data.service as ServiceItem) || toSave;
      applyServiceOverrideLocal(saved);
      if (auth.currentUser) {
        await saveServiceOverride(saved).catch(() => undefined);
        await recordAuditLog(
          'service_saved',
          'service',
          saved.id,
          `Saved ${saved.titleEn} (status: ${saved.status})`
        ).catch(() => undefined);
      }
      setFeedback(locale === 'ar' ? 'تم حفظ الخدمة بنجاح وتسجيل العملية.' : 'Service saved persistently and audit logged.');
      setEditing(null);
    } catch {
      setFeedback(locale === 'ar' ? 'تعذر حفظ الخدمة. يرجى المحاولة مرة أخرى.' : 'Could not save service right now. Please retry.');
    } finally {
      setSaving(false);
    }
  };

  const quickStatus = async (srv: ServiceItem, nextStatus: ServiceStatus) => {
    if (!canEdit) return;
    const updated: ServiceItem = {
      ...srv,
      status: nextStatus,
      updatedAt: new Date().toISOString(),
    };
    try {
      const headers = await getAdminBearerHeader();
      const res = await fetch('/api/admin/services', {
        method: 'PUT',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify(updated),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFeedback(data?.error || 'Failed to update service status.');
        return;
      }
      const saved = (data.service as ServiceItem) || updated;
      applyServiceOverrideLocal(saved);
      if (auth.currentUser) {
        await saveServiceOverride(saved).catch(() => undefined);
        await recordAuditLog(
          'service_status_changed',
          'service',
          srv.id,
          `Status changed from ${srv.status} to ${nextStatus}`
        ).catch(() => undefined);
      }
      setFeedback(`Updated "${srv.titleEn}" → ${nextStatus}.`);
    } catch {
      setFeedback('Failed to update service status.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={locale === 'ar' ? 'بحث في الخدمات…' : 'Search services…'}
              className="ps-9 pe-3 py-2 border border-slate-300 text-sm bg-white"
            />
          </div>
          <select
            value={divisionFilter}
            onChange={(e) => setDivisionFilter(e.target.value as DivisionId | 'all')}
            className="px-3 py-2 border border-slate-300 text-sm bg-white"
          >
            <option value="all">{locale === 'ar' ? 'جميع الأقسام' : 'All Divisions'}</option>
            {SERVICE_DIVISIONS.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name[locale]}
              </option>
            ))}
          </select>
        </div>

        {canEdit && (
          <button
            type="button"
            onClick={() => {
              setEditing(EMPTY_DRAFT());
              setFeedback('');
            }}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#0B1F3A] text-white text-sm font-medium hover:bg-[#174A8B] cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{locale === 'ar' ? 'إضافة خدمة جديدة' : 'New Service'}</span>
          </button>
        )}
      </div>

      {feedback && (
        <div className="border border-slate-200 bg-[#F5F7FA] px-4 py-2.5 text-sm text-[#0B1F3A]">
          {feedback}
        </div>
      )}

      {editing && (
        <form onSubmit={handleSave} className="border border-slate-300 bg-[#F5F7FA] p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-[#0B1F3A]">
              {editing.id ? `Edit: ${editing.titleEn}` : 'Create Bilingual Service'}
            </h3>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="text-xs font-medium text-slate-600 underline cursor-pointer"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Title (English) *</label>
              <input
                required
                value={editing.titleEn}
                onChange={(e) => setEditing({ ...editing, titleEn: e.target.value })}
                className="w-full px-3 py-2 bg-white border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Title (Arabic) *</label>
              <input
                required
                dir="rtl"
                value={editing.titleAr}
                onChange={(e) => setEditing({ ...editing, titleAr: e.target.value })}
                className="w-full px-3 py-2 bg-white border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">URL Slug *</label>
              <input
                required
                value={editing.slug}
                onChange={(e) => setEditing({ ...editing, slug: sanitizeSlug(e.target.value) })}
                placeholder="e.g. corporate-advisory"
                className="w-full px-3 py-2 bg-white border border-slate-300 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Division</label>
              <select
                value={editing.divisionId}
                onChange={(e) => setEditing({ ...editing, divisionId: e.target.value as DivisionId })}
                className="w-full px-3 py-2 bg-white border border-slate-300 text-sm"
              >
                {SERVICE_DIVISIONS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name.en}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Publication Status</label>
              <select
                value={editing.status}
                onChange={(e) => setEditing({ ...editing, status: e.target.value as ServiceStatus })}
                className="w-full px-3 py-2 bg-white border border-slate-300 text-sm"
              >
                <option value="draft">Draft</option>
                <option value="pending_review">Pending Review</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Source Classification</label>
              <select
                value={editing.sourceType}
                onChange={(e) =>
                  setEditing({ ...editing, sourceType: e.target.value as ServiceSourceType })
                }
                className="w-full px-3 py-2 bg-white border border-slate-300 text-sm"
              >
                <option value="proposed">Proposed Expansion</option>
                <option value="documented">Documented in Profile</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Summary (English)</label>
              <textarea
                rows={2}
                value={editing.summaryEn}
                onChange={(e) => setEditing({ ...editing, summaryEn: e.target.value })}
                className="w-full px-3 py-2 bg-white border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Summary (Arabic)</label>
              <textarea
                rows={2}
                dir="rtl"
                value={editing.summaryAr}
                onChange={(e) => setEditing({ ...editing, summaryAr: e.target.value })}
                className="w-full px-3 py-2 bg-white border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Image URL (Optional)</label>
              <input
                value={editing.imageUrl || ''}
                onChange={(e) => setEditing({ ...editing, imageUrl: e.target.value })}
                className="w-full px-3 py-2 bg-white border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Display Order</label>
              <input
                type="number"
                value={editing.displayOrder}
                onChange={(e) =>
                  setEditing({ ...editing, displayOrder: Number(e.target.value) || 0 })
                }
                className="w-full px-3 py-2 bg-white border border-slate-300 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">SEO Title (EN)</label>
              <input
                value={editing.seoTitleEn || ''}
                onChange={(e) => setEditing({ ...editing, seoTitleEn: e.target.value })}
                className="w-full px-3 py-2 bg-white border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">SEO Title (AR)</label>
              <input
                dir="rtl"
                value={editing.seoTitleAr || ''}
                onChange={(e) => setEditing({ ...editing, seoTitleAr: e.target.value })}
                className="w-full px-3 py-2 bg-white border border-slate-300 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-6 text-sm">
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={editing.featured}
                onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
              />
              <span>Featured on homepage</span>
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={editing.regulated}
                onChange={(e) => setEditing({ ...editing, regulated: e.target.checked })}
              />
              <span>Regulated service (requires verification)</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0B1F3A] text-white text-sm font-semibold hover:bg-[#174A8B] cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving…' : 'Save Service'}</span>
          </button>
        </form>
      )}

      <div className="overflow-x-auto border border-slate-200 bg-white">
        <table className="w-full text-sm text-start">
          <thead className="bg-[#F5F7FA] border-b border-slate-200 text-xs text-slate-600">
            <tr>
              <th className="py-3 px-4 text-start font-semibold">Service</th>
              <th className="py-3 px-4 text-start font-semibold">Division</th>
              <th className="py-3 px-4 text-start font-semibold">Source</th>
              <th className="py-3 px-4 text-start font-semibold">Status</th>
              <th className="py-3 px-4 text-end font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((srv) => (
              <tr key={srv.id} className="hover:bg-[#F5F7FA]/60">
                <td className="py-3 px-4">
                  <p className="font-medium text-[#0B1F3A]">{srv.titleEn}</p>
                  <p className="text-xs text-slate-500" dir="rtl">{srv.titleAr}</p>
                </td>
                <td className="py-3 px-4 text-xs text-slate-600">{srv.divisionId}</td>
                <td className="py-3 px-4 text-xs text-slate-600">
                  {srv.sourceType}
                  {srv.regulated ? ' · regulated' : ''}
                </td>
                <td className="py-3 px-4 text-xs">
                  {canEdit ? (
                    <select
                      aria-label={`Publication status for ${srv.titleEn}`}
                      value={srv.status}
                      onChange={(e) => quickStatus(srv, e.target.value as ServiceStatus)}
                      className="border border-slate-300 bg-white px-2 py-1 text-xs"
                    >
                      <option value="draft">Draft</option>
                      <option value="pending_review">Pending Review</option>
                      <option value="published">Published</option>
                      <option value="archived">Archived</option>
                    </select>
                  ) : (
                    <span>{srv.status}</span>
                  )}
                </td>
                <td className="py-3 px-4 text-end whitespace-nowrap space-x-3">
                  <button
                    type="button"
                    onClick={() => navigate(`/services/${srv.divisionId}/${srv.slug}`)}
                    className="inline-flex items-center gap-1 text-xs text-[#174A8B] hover:underline cursor-pointer"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Preview</span>
                  </button>
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => setEditing({ ...srv })}
                      className="text-xs font-medium text-[#0B1F3A] hover:underline cursor-pointer"
                    >
                      Edit
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
