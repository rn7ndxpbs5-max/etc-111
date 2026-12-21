import React, { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { auth } from '../../firebase/config';
import {
  deleteArticle,
  fetchAllArticles,
  recordAuditLog,
  saveArticle,
  saveJobOpening,
} from '../../firebase/repository';
import type {
  ArticleCategory,
  ArticleRecord,
  AuditLogRecord,
  EmploymentType,
  JobOpeningRecord,
  SiteSettings,
} from '../../types/domain';
import { sanitizeSlug } from '../../utils/validation';
import { getAdminBearerHeader } from '../../utils/emailClient';

export function ArticlesManager({ canEdit }: { canEdit: boolean }) {
  const [rows, setRows] = useState<ArticleRecord[]>([]);
  const [editing, setEditing] = useState<ArticleRecord | null>(null);
  const [msg, setMsg] = useState('');

  const load = () => {
    fetchAllArticles().then(setRows).catch(() => setMsg('Could not load articles.'));
  };

  useEffect(() => {
    load();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !canEdit) return;
    const slug = sanitizeSlug(editing.slug || editing.titleEn);
    if (!slug) return;
    try {
      await saveArticle(editing.id || slug, { ...editing, slug });
      await recordAuditLog('article_saved', 'article', slug, `Saved article ${editing.titleEn} (${editing.status})`);
      setEditing(null);
      setMsg('Article saved.');
      load();
    } catch {
      setMsg('Failed to save article.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-600">{rows.length} articles in database.</p>
        {canEdit && (
          <button
            type="button"
            onClick={() =>
              setEditing({
                slug: '',
                category: 'tax_updates',
                status: 'draft',
                featured: false,
                titleEn: '',
                titleAr: '',
                excerptEn: '',
                excerptAr: '',
                bodyEn: '',
                bodyAr: '',
                authorName: '',
                publishedAt: new Date().toISOString().slice(0, 10),
                updatedAt: new Date().toISOString(),
              })
            }
            className="px-4 py-2 bg-[#0B1F3A] text-white text-sm font-medium cursor-pointer"
          >
            New Article
          </button>
        )}
      </div>
      {msg && <p className="text-xs text-[#174A8B]">{msg}</p>}

      {editing && (
        <form onSubmit={handleSave} className="border border-slate-300 bg-[#F5F7FA] p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              required
              placeholder="Title (English)"
              value={editing.titleEn}
              onChange={(e) => setEditing({ ...editing, titleEn: e.target.value })}
              className="px-3 py-2 bg-white border border-slate-300 text-sm"
            />
            <input
              required
              dir="rtl"
              placeholder="Title (Arabic)"
              value={editing.titleAr}
              onChange={(e) => setEditing({ ...editing, titleAr: e.target.value })}
              className="px-3 py-2 bg-white border border-slate-300 text-sm"
            />
            <input
              required
              placeholder="slug-name"
              value={editing.slug}
              onChange={(e) => setEditing({ ...editing, slug: sanitizeSlug(e.target.value) })}
              className="px-3 py-2 bg-white border border-slate-300 text-sm font-mono"
            />
            <select
              value={editing.category}
              onChange={(e) => setEditing({ ...editing, category: e.target.value as ArticleCategory })}
              className="px-3 py-2 bg-white border border-slate-300 text-sm"
            >
              <option value="tax_updates">Tax Updates</option>
              <option value="international_taxation">International Taxation</option>
              <option value="business_advisory">Business Advisory</option>
              <option value="regulatory_developments">Regulatory Developments</option>
              <option value="financial_insights">Financial Insights</option>
            </select>
            <select
              value={editing.status}
              onChange={(e) => setEditing({ ...editing, status: e.target.value as ArticleRecord['status'] })}
              className="px-3 py-2 bg-white border border-slate-300 text-sm"
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </select>
            <input
              placeholder="Verified Author Name"
              value={editing.authorName || ''}
              onChange={(e) => setEditing({ ...editing, authorName: e.target.value })}
              className="px-3 py-2 bg-white border border-slate-300 text-sm"
            />
            <textarea
              rows={3}
              placeholder="Body (English)"
              value={editing.bodyEn || ''}
              onChange={(e) => setEditing({ ...editing, bodyEn: e.target.value })}
              className="px-3 py-2 bg-white border border-slate-300 text-sm"
            />
            <textarea
              rows={3}
              dir="rtl"
              placeholder="Body (Arabic)"
              value={editing.bodyAr || ''}
              onChange={(e) => setEditing({ ...editing, bodyAr: e.target.value })}
              className="px-3 py-2 bg-white border border-slate-300 text-sm"
            />
          </div>
          <div className="flex gap-3">
            <button type="submit" className="px-4 py-2 bg-[#0B1F3A] text-white text-sm cursor-pointer">
              Save Article
            </button>
            <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 text-sm text-slate-600 cursor-pointer">
              Cancel
            </button>
          </div>
        </form>
      )}

      {rows.length === 0 ? (
        <p className="text-sm text-slate-500 border border-slate-200 bg-white p-8 text-center">
          No articles created yet. Genuine publications appear on the public Insights page only when set to Published.
        </p>
      ) : (
        <div className="border border-slate-200 bg-white divide-y divide-slate-100">
          {rows.map((art) => (
            <div key={art.id || art.slug} className="p-4 flex items-center justify-between gap-4">
              <div>
                <p className="font-medium text-[#0B1F3A]">{art.titleEn}</p>
                <p className="text-xs text-slate-500">{art.category} · {art.status}</p>
              </div>
              {canEdit && (
                <div className="flex gap-3 text-xs">
                  <button type="button" onClick={() => setEditing(art)} className="underline text-[#174A8B] cursor-pointer">
                    Edit
                  </button>
                  {art.id && (
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteArticle(art.id!);
                        load();
                      }}
                      className="underline text-red-700 cursor-pointer"
                    >
                      Delete
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function CareersManager({ canEdit }: { canEdit: boolean }) {
  const [rows, setRows] = useState<JobOpeningRecord[]>([]);
  const [editing, setEditing] = useState<JobOpeningRecord | null>(null);
  const [msg, setMsg] = useState('');

  const load = async () => {
    try {
      const headers = await getAdminBearerHeader();
      const res = await fetch('/api/admin/careers', { headers, credentials: 'same-origin' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || 'Could not load openings.');
      setRows(Array.isArray(data.openings) ? data.openings : []);
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'Could not load openings.');
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !canEdit) return;
    const id = editing.id || `job_${Date.now()}`;
    try {
      const headers = await getAdminBearerHeader();
      const res = await fetch('/api/admin/careers', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify({ ...editing, id }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || 'Failed to save vacancy.');
      if (auth.currentUser) {
        await saveJobOpening(id, (data.opening as JobOpeningRecord) || editing).catch(() => undefined);
        await recordAuditLog('career_saved', 'job_opening', id, `Saved opening ${editing.titleEn} (${editing.status})`).catch(
          () => undefined
        );
      }
      setEditing(null);
      setMsg('Vacancy saved.');
      await load();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'Failed to save vacancy.');
    }
  };

  const handleDelete = async (id?: string) => {
    if (!id || !canEdit) return;
    try {
      const headers = await getAdminBearerHeader();
      const res = await fetch(`/api/admin/careers/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        credentials: 'same-origin',
        headers,
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.error || 'Failed to delete vacancy.');
      }
      setMsg('Vacancy deleted.');
      await load();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'Failed to delete vacancy.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-600">{rows.length} job openings in database.</p>
        {canEdit && (
          <button
            type="button"
            onClick={() =>
              setEditing({
                status: 'draft',
                titleEn: '',
                titleAr: '',
                departmentEn: '',
                departmentAr: '',
                locationEn: '',
                locationAr: '',
                employmentType: 'full_time',
                descriptionEn: '',
                descriptionAr: '',
                updatedAt: new Date().toISOString(),
              })
            }
            className="px-4 py-2 bg-[#0B1F3A] text-white text-sm font-medium cursor-pointer"
          >
            New Vacancy
          </button>
        )}
      </div>
      {msg && <p className="text-xs text-[#174A8B]">{msg}</p>}

      {editing && (
        <form onSubmit={handleSave} className="border border-slate-300 bg-[#F5F7FA] p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              required
              placeholder="Role Title (English)"
              value={editing.titleEn}
              onChange={(e) => setEditing({ ...editing, titleEn: e.target.value })}
              className="px-3 py-2 bg-white border border-slate-300 text-sm"
            />
            <input
              required
              dir="rtl"
              placeholder="Role Title (Arabic)"
              value={editing.titleAr}
              onChange={(e) => setEditing({ ...editing, titleAr: e.target.value })}
              className="px-3 py-2 bg-white border border-slate-300 text-sm"
            />
            <select
              value={editing.employmentType}
              onChange={(e) => setEditing({ ...editing, employmentType: e.target.value as EmploymentType })}
              className="px-3 py-2 bg-white border border-slate-300 text-sm"
            >
              <option value="full_time">Full Time</option>
              <option value="part_time">Part Time</option>
              <option value="contract">Contract</option>
              <option value="internship">Internship</option>
            </select>
            <select
              value={editing.status}
              onChange={(e) => setEditing({ ...editing, status: e.target.value as JobOpeningRecord['status'] })}
              className="px-3 py-2 bg-white border border-slate-300 text-sm"
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="closed">Closed</option>
            </select>
            <textarea
              rows={3}
              placeholder="Description (English)"
              value={editing.descriptionEn || ''}
              onChange={(e) => setEditing({ ...editing, descriptionEn: e.target.value })}
              className="px-3 py-2 bg-white border border-slate-300 text-sm"
            />
            <textarea
              rows={3}
              dir="rtl"
              placeholder="Description (Arabic)"
              value={editing.descriptionAr || ''}
              onChange={(e) => setEditing({ ...editing, descriptionAr: e.target.value })}
              className="px-3 py-2 bg-white border border-slate-300 text-sm"
            />
          </div>
          <div className="flex gap-3">
            <button type="submit" className="px-4 py-2 bg-[#0B1F3A] text-white text-sm cursor-pointer">
              Save Vacancy
            </button>
            <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 text-sm text-slate-600 cursor-pointer">
              Cancel
            </button>
          </div>
        </form>
      )}

      {rows.length === 0 ? (
        <p className="text-sm text-slate-500 border border-slate-200 bg-white p-8 text-center">
          No vacancies stored yet. Public Careers page displays an honest empty state until a real opening is published.
        </p>
      ) : (
        <div className="border border-slate-200 bg-white divide-y divide-slate-100">
          {rows.map((job) => (
            <div key={job.id} className="p-4 flex items-center justify-between gap-4">
              <div>
                <p className="font-medium text-[#0B1F3A]">{job.titleEn}</p>
                <p className="text-xs text-slate-500">{job.employmentType} · {job.status}</p>
              </div>
              {canEdit && (
                <div className="flex gap-3 text-xs">
                  <button type="button" onClick={() => setEditing(job)} className="underline text-[#174A8B] cursor-pointer">
                    Edit
                  </button>
                  {job.id && (
                    <button
                      type="button"
                      onClick={() => void handleDelete(job.id)}
                      className="underline text-red-700 cursor-pointer"
                    >
                      Delete
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function SettingsManager({ canAdmin }: { canAdmin: boolean }) {
  const { siteSettings, setSiteSettingsState } = useApp();
  const [form, setForm] = useState<SiteSettings>(siteSettings);
  const [msg, setMsg] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(siteSettings);
  }, [siteSettings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canAdmin) return;
    setSaving(true);
    setMsg('');
    try {
      const payload = { ...form, updatedAt: new Date().toISOString() };
      const headers = await getAdminBearerHeader();
      const res = await fetch('/api/admin/site-settings', {
        method: 'PUT',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || `Save failed (${res.status})`);
      const saved = (data.settings || payload) as SiteSettings;
      setSiteSettingsState(saved);
      setMsg('Verified site settings saved.');
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'Failed to save site settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="border border-slate-200 bg-white p-6 space-y-5 max-w-3xl">
      <p className="text-sm text-slate-600">
        Only enter verified corporate information. Leave unknown fields blank so unverified claims are never displayed publicly.
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Brand Name</label>
          <input
            required
            disabled={!canAdmin}
            value={form.brandName}
            onChange={(e) => setForm({ ...form, brandName: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Established Year</label>
          <input
            dir="ltr"
            maxLength={10}
            disabled={!canAdmin}
            value={form.establishedYear || '2009'}
            onChange={(e) => setForm({ ...form, establishedYear: e.target.value })}
            placeholder="2009"
            className="w-full px-3 py-2 border border-slate-300 text-sm tabular-nums"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Official Email</label>
          <input
            type="email"
            required
            disabled={!canAdmin}
            value={form.officialEmail}
            onChange={(e) => setForm({ ...form, officialEmail: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Direct / Secondary Email</label>
          <input
            type="email"
            dir="ltr"
            disabled={!canAdmin}
            value={form.secondaryEmail || ''}
            onChange={(e) => setForm({ ...form, secondaryEmail: e.target.value })}
            placeholder="mohamed@etc-et.com"
            className="w-full px-3 py-2 border border-slate-300 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Company Name (EN)</label>
          <input
            required
            disabled={!canAdmin}
            value={form.legalName}
            onChange={(e) => setForm({ ...form, legalName: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Company Name (AR)</label>
          <input
            dir="rtl"
            disabled={!canAdmin}
            value={form.legalNameAr || ''}
            onChange={(e) => setForm({ ...form, legalNameAr: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Owner Name (EN)</label>
          <input
            disabled={!canAdmin}
            value={form.ownerNameEn || ''}
            onChange={(e) => setForm({ ...form, ownerNameEn: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Owner Name (AR)</label>
          <input
            dir="rtl"
            disabled={!canAdmin}
            value={form.ownerNameAr || ''}
            onChange={(e) => setForm({ ...form, ownerNameAr: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Owner Title (EN)</label>
          <input
            disabled={!canAdmin}
            value={form.ownerTitleEn || ''}
            onChange={(e) => setForm({ ...form, ownerTitleEn: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Owner Title (AR)</label>
          <input
            dir="rtl"
            disabled={!canAdmin}
            value={form.ownerTitleAr || ''}
            onChange={(e) => setForm({ ...form, ownerTitleAr: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Primary Mobile</label>
          <input
            dir="ltr"
            disabled={!canAdmin}
            value={form.primaryPhone || form.phone || ''}
            onChange={(e) => setForm({ ...form, primaryPhone: e.target.value, phone: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Secondary Mobile</label>
          <input
            dir="ltr"
            disabled={!canAdmin}
            value={form.secondaryPhone || ''}
            onChange={(e) => setForm({ ...form, secondaryPhone: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Office Address (EN)</label>
          <input
            disabled={!canAdmin}
            value={form.officeAddressEn || ''}
            onChange={(e) => setForm({ ...form, officeAddressEn: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Office Address (AR)</label>
          <input
            dir="rtl"
            disabled={!canAdmin}
            value={form.officeAddressAr || ''}
            onChange={(e) => setForm({ ...form, officeAddressAr: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Authentic Logo URL</label>
          <input
            disabled={!canAdmin}
            value={form.logoUrl || ''}
            onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
            placeholder="https://..."
            className="w-full px-3 py-2 border border-slate-300 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Verified LinkedIn URL</label>
          <input
            disabled={!canAdmin}
            value={form.linkedInUrl || ''}
            onChange={(e) => setForm({ ...form, linkedInUrl: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 text-sm"
          />
        </div>
      </div>
      {msg && <p className="text-xs text-[#174A8B]">{msg}</p>}
      {canAdmin && (
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0B1F3A] text-white text-sm font-semibold hover:bg-[#174A8B] cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving…' : 'Save Settings'}</span>
        </button>
      )}
    </form>
  );
}

export function AuditLogsViewer() {
  const [logs, setLogs] = useState<AuditLogRecord[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const headers = await getAdminBearerHeader();
        const apiRes = await fetch('/api/admin/audit-logs', {
          headers,
          credentials: 'same-origin',
        });
        if (!apiRes.ok) throw new Error('forbidden');
        const data = await apiRes.json();
        const apiLogs: AuditLogRecord[] = Array.isArray(data?.logs) ? data.logs : [];
        const sorted = [...apiLogs].sort((a, b) =>
          (b.createdAt || '').localeCompare(a.createdAt || '')
        );
        if (active) setLogs(sorted);
      } catch {
        if (active) setError('Audit logs require owner privileges.');
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, []);

  if (error) return <p className="text-sm text-slate-600">{error}</p>;
  if (logs.length === 0) {
    return (
      <p className="text-sm text-slate-500 border border-slate-200 bg-white p-8 text-center">
        No audit events recorded yet.
      </p>
    );
  }

  return (
    <div className="border border-slate-200 bg-white overflow-x-auto">
      <table className="w-full text-sm text-start">
        <thead className="bg-[#F5F7FA] border-b border-slate-200 text-xs text-slate-600">
          <tr>
            <th className="py-3 px-4 text-start font-semibold">Timestamp</th>
            <th className="py-3 px-4 text-start font-semibold">Actor</th>
            <th className="py-3 px-4 text-start font-semibold">Action</th>
            <th className="py-3 px-4 text-start font-semibold">Summary</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {logs.map((l) => (
            <tr key={l.id}>
              <td className="py-3 px-4 text-xs font-mono tabular-nums text-slate-500 whitespace-nowrap">
                {l.createdAt.slice(0, 19).replace('T', ' ')}
              </td>
              <td className="py-3 px-4 text-xs">{l.actorEmail}</td>
              <td className="py-3 px-4 text-xs font-mono text-[#174A8B]">{l.action}</td>
              <td className="py-3 px-4 text-xs text-slate-700">{l.summary}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
