import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Archive,
  CheckCircle2,
  Database,
  ExternalLink,
  Eye,
  Pin,
  Plus,
  Search,
  Star,
  Trash2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type {
  ArticleCategory,
  ArticleContentType,
  ArticleRecord,
  ArticleStatus,
} from '../../types/domain';
import {
  ARTICLE_STATUS_OPTIONS,
  evaluateArticleFreshness,
  getArticleStatusMeta,
  getCategoryMeta,
  getContentTypeLabel,
  normalizeArticleCategory,
  TAX_KNOWLEDGE_CATEGORIES,
} from '../../utils/articleHelpers';
import { getAdminBearerHeader } from '../../utils/emailClient';
import { sanitizeSlug, isSafeHttpUrl } from '../../utils/validation';
import { deleteArticle as deleteFsArticle, saveArticle as saveFsArticle } from '../../firebase/repository';

export function ArticlesKnowledgeManager({ canEdit, canAdmin }: { canEdit: boolean; canAdmin: boolean }) {
  const { locale, navigate, ownerSession, user, staffRole, refreshPublicContent } = useApp();
  const isAr = locale === 'ar';

  const [rows, setRows] = useState<ArticleRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [importing, setImporting] = useState(false);
  const [editing, setEditing] = useState<ArticleRecord | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState<ArticleStatus | 'all' | 'flagged'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [search, setSearch] = useState('');

  const loadArticles = useCallback(async () => {
    setLoading(true);
    setErr(null);
    try {
      const headers = await getAdminBearerHeader();
      const res = await fetch('/api/admin/articles', { headers, credentials: 'same-origin' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || `HTTP ${res.status}`);
      setRows(Array.isArray(data?.articles) ? data.articles : []);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Unable to load articles.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadArticles();
  }, [loadArticles]);

  const handleImportDraftLibrary = async () => {
    if (!canEdit) return;
    setImporting(true);
    setMsg(null);
    setErr(null);
    try {
      const headers = await getAdminBearerHeader();
      const res = await fetch('/api/admin/articles/import', {
        method: 'POST',
        credentials: 'same-origin',
        headers,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || `Import failed (${res.status})`);
      if (Array.isArray(data?.articles)) setRows(data.articles);
      setMsg(
        isAr
          ? `تم استيراد ${data.added} مقالًا موثقًا كمسودات قيد المراجعة (تم تخطي ${data.skipped} مكرر). لا يتم نشر أي مقال تلقائيًا.`
          : `Imported ${data.added} verified articles for review (${data.skipped} duplicate slugs skipped). Nothing was auto-published.`
      );
      await refreshPublicContent();
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Import failed.');
    } finally {
      setImporting(false);
    }
  };

  const persistArticle = async (article: ArticleRecord) => {
    const slug = sanitizeSlug(article.slug || article.titleEn);
    if (!slug) throw new Error('A valid URL slug is required.');
    const payload: ArticleRecord = {
      ...article,
      id: article.id || slug,
      slug,
      updatedAt: new Date().toISOString(),
    };
    const headers = await getAdminBearerHeader();
    const res = await fetch('/api/admin/articles', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', ...headers },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data?.error || `Save failed (${res.status})`);
    if (user && staffRole && !ownerSession) {
      await saveFsArticle(payload.id || slug, data.article || payload).catch(() => undefined);
    }
    await loadArticles();
    await refreshPublicContent();
    return data.article as ArticleRecord;
  };

  const handleSaveForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !canEdit) return;
    setMsg(null);
    setErr(null);
    try {
      const saved = await persistArticle(editing);
      setEditing(null);
      setMsg(`Saved "${saved.titleEn}" (${saved.status}).`);
    } catch (ex) {
      setErr(ex instanceof Error ? ex.message : 'Failed to save article.');
    }
  };

  const quickStatusChange = async (art: ArticleRecord, nextStatus: ArticleStatus) => {
    if (!canEdit) return;
    setMsg(null);
    setErr(null);
    try {
      const next: ArticleRecord = {
        ...art,
        status: nextStatus,
        ...(nextStatus === 'published' && !art.publishedAt
          ? { publishedAt: new Date().toISOString().slice(0, 10) }
          : {}),
      };
      await persistArticle(next);
      setMsg(`Updated "${art.titleEn}" → ${nextStatus}.`);
    } catch (ex) {
      setErr(ex instanceof Error ? ex.message : 'Status update failed.');
    }
  };

  const handleTogglePin = async (art: ArticleRecord) => {
    if (!canEdit) return;
    try {
      await persistArticle({ ...art, pinnedToHome: !art.pinnedToHome });
    } catch (ex) {
      setErr(ex instanceof Error ? ex.message : 'Could not update pin state.');
    }
  };

  const handleToggleFeatured = async (art: ArticleRecord) => {
    if (!canEdit) return;
    try {
      await persistArticle({ ...art, featured: !art.featured });
    } catch (ex) {
      setErr(ex instanceof Error ? ex.message : 'Could not update featured state.');
    }
  };

  const handleDelete = async (art: ArticleRecord) => {
    if (!canAdmin) return;
    const idOrSlug = art.id || art.slug;
    try {
      const headers = await getAdminBearerHeader();
      const res = await fetch(`/api/admin/articles/${encodeURIComponent(idOrSlug)}`, {
        method: 'DELETE',
        credentials: 'same-origin',
        headers,
      });
      if (!res.ok) throw new Error(`Delete failed (${res.status})`);
      if (user && staffRole && !ownerSession && art.id) {
        await deleteFsArticle(art.id).catch(() => undefined);
      }
      setMsg(`Deleted "${art.titleEn}".`);
      await loadArticles();
      await refreshPublicContent();
    } catch (ex) {
      setErr(ex instanceof Error ? ex.message : 'Delete failed.');
    }
  };

  const counts = useMemo(() => {
    const out: Record<string, number> = { all: rows.length, flagged: 0 };
    for (const r of rows) {
      out[r.status] = (out[r.status] || 0) + 1;
      if (evaluateArticleFreshness(r).needsReview) out.flagged += 1;
    }
    return out;
  }, [rows]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((a) => {
      if (statusFilter === 'flagged') {
        if (!evaluateArticleFreshness(a).needsReview) return false;
      } else if (statusFilter !== 'all' && a.status !== statusFilter) {
        return false;
      }
      if (categoryFilter !== 'all' && normalizeArticleCategory(a.category) !== categoryFilter) {
        return false;
      }
      if (q) {
        const hay = `${a.titleEn} ${a.titleAr} ${a.slug} ${a.legislationRefEn || ''} ${a.sourceName || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [rows, statusFilter, categoryFilter, search]);

  return (
    <div className="space-y-6">
      {/* Header & explicit import trigger */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white border border-slate-200 p-5">
        <div>
          <h2 className="text-lg font-semibold text-[#0B1F3A]">
            {isAr ? 'إدارة مركز المعرفة الضريبية' : 'Tax Knowledge Center Editorial Workflow'}
          </h2>
          <p className="text-xs text-slate-600 mt-1">
            {isAr
              ? 'لا تظهر للمستخدمين سوى المقالات ذات الحالة "منشور" فقط. جميع المسودات والمقالات المستوردة تبقى قيد المراجعة حتى يعتمدها المالك.'
              : 'Only articles marked Published appear on the public website and sitemap. Imported verified drafts always require explicit approval.'}
          </p>
        </div>
        {canEdit && (
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={importing}
              onClick={() => void handleImportDraftLibrary()}
              className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#5B21B6] text-[#5B21B6] hover:bg-[#F3E8FF] text-xs font-semibold cursor-pointer disabled:opacity-60"
            >
              <Database className="w-3.5 h-3.5" />
              <span>
                {importing
                  ? isAr
                    ? 'جاري الاستيراد...'
                    : 'Importing...'
                  : isAr
                    ? 'استيراد مكتبة المسودات الموثقة'
                    : 'Import Verified Draft Library'}
              </span>
            </button>
            <button
              type="button"
              onClick={() =>
                setEditing({
                  slug: '',
                  category: 'egyptian_tax_updates',
                  contentType: 'etc_analysis',
                  status: 'draft',
                  featured: false,
                  pinnedToHome: false,
                  titleEn: '',
                  titleAr: '',
                  excerptEn: '',
                  excerptAr: '',
                  bodyEn: '',
                  bodyAr: '',
                  implicationsEn: '',
                  implicationsAr: '',
                  complianceNotesEn: '',
                  complianceNotesAr: '',
                  legislationRefEn: '',
                  legislationRefAr: '',
                  sourceName: '',
                  sourceUrl: '',
                  lastVerifiedAt: new Date().toISOString().slice(0, 10),
                  updatedAt: new Date().toISOString(),
                })
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0B1F3A] hover:bg-[#174A8B] text-white text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isAr ? 'مقال جديد' : 'New Article'}</span>
            </button>
          </div>
        )}
      </div>

      {/* Status summary chips */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setStatusFilter('all')}
          className={`px-3 py-1.5 text-xs font-semibold border cursor-pointer ${
            statusFilter === 'all' ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]' : 'bg-white text-slate-700 border-slate-300'
          }`}
        >
          All ({counts.all || 0})
        </button>
        {ARTICLE_STATUS_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => setStatusFilter(opt.id)}
            className={`px-3 py-1.5 text-xs font-semibold border cursor-pointer ${
              statusFilter === opt.id ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]' : opt.badgeClass
            }`}
          >
            {isAr ? opt.labelAr : opt.labelEn} ({counts[opt.id] || 0})
          </button>
        ))}
        <button
          type="button"
          onClick={() => setStatusFilter('flagged')}
          className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold border cursor-pointer ${
            statusFilter === 'flagged'
              ? 'bg-amber-600 text-white border-amber-700'
              : 'bg-amber-50 text-amber-800 border-amber-300'
          }`}
        >
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>Needs Review ({counts.flagged || 0})</span>
        </button>
      </div>

      {/* Search & Category Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={isAr ? 'ابحث بالعنوان أو الرابط أو القانون...' : 'Search title, slug, law, or source...'}
            className="w-full ps-9 pe-3 py-2 bg-white border border-slate-300 text-sm focus:outline-none focus:border-[#174A8B]"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3 py-2 bg-white border border-slate-300 text-sm"
        >
          <option value="all">All 14 Categories</option>
          {TAX_KNOWLEDGE_CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.code} · {isAr ? c.labelAr : c.labelEn}
            </option>
          ))}
        </select>
      </div>

      {msg && <div className="p-3 bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">{msg}</div>}
      {err && <div className="p-3 bg-red-50 border border-red-200 text-xs text-red-800">{err}</div>}

      {/* Full Bilingual Article Editor */}
      {editing && (
        <form onSubmit={handleSaveForm} className="bg-white border-2 border-[#174A8B] p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h3 className="text-base font-semibold text-[#0B1F3A]">
              {editing.id ? 'Edit Article' : 'Create New Article'}
            </h3>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="text-xs text-slate-600 hover:text-[#0B1F3A] cursor-pointer"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              required
              placeholder="Title (English)"
              value={editing.titleEn}
              onChange={(e) => setEditing({ ...editing, titleEn: e.target.value })}
              className="px-3 py-2 border border-slate-300 text-sm"
            />
            <input
              required
              dir="rtl"
              placeholder="العنوان (بالعربية)"
              value={editing.titleAr}
              onChange={(e) => setEditing({ ...editing, titleAr: e.target.value })}
              className="px-3 py-2 border border-slate-300 text-sm"
            />
            <input
              required
              placeholder="url-slug"
              value={editing.slug}
              onChange={(e) => setEditing({ ...editing, slug: sanitizeSlug(e.target.value) })}
              className="px-3 py-2 border border-slate-300 text-sm font-mono"
            />
            <select
              value={normalizeArticleCategory(editing.category)}
              onChange={(e) => setEditing({ ...editing, category: e.target.value as ArticleCategory })}
              className="px-3 py-2 border border-slate-300 text-sm"
            >
              {TAX_KNOWLEDGE_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code} · {c.labelEn}
                </option>
              ))}
            </select>
            <select
              value={editing.contentType || 'etc_analysis'}
              onChange={(e) => setEditing({ ...editing, contentType: e.target.value as ArticleContentType })}
              className="px-3 py-2 border border-slate-300 text-sm"
            >
              <option value="official_update">Official Regulatory Update</option>
              <option value="etc_analysis">ETC Professional Analysis</option>
            </select>
            <select
              value={editing.status}
              onChange={(e) => setEditing({ ...editing, status: e.target.value as ArticleStatus })}
              className="px-3 py-2 border border-slate-300 text-sm"
            >
              {ARTICLE_STATUS_OPTIONS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.labelEn}
                </option>
              ))}
            </select>
            <input
              placeholder="Primary Official Source Name"
              value={editing.sourceName || ''}
              onChange={(e) => setEditing({ ...editing, sourceName: e.target.value })}
              className="px-3 py-2 border border-slate-300 text-sm"
            />
            <input
              placeholder="Official Source URL (https://...)"
              value={editing.sourceUrl || ''}
              onChange={(e) => setEditing({ ...editing, sourceUrl: e.target.value })}
              className="px-3 py-2 border border-slate-300 text-sm font-mono"
            />
            <input
              placeholder="Legislation Reference (EN)"
              value={editing.legislationRefEn || ''}
              onChange={(e) => setEditing({ ...editing, legislationRefEn: e.target.value })}
              className="px-3 py-2 border border-slate-300 text-sm"
            />
            <input
              dir="rtl"
              placeholder="المرجع التشريعي (AR)"
              value={editing.legislationRefAr || ''}
              onChange={(e) => setEditing({ ...editing, legislationRefAr: e.target.value })}
              className="px-3 py-2 border border-slate-300 text-sm"
            />
            <input
              type="date"
              placeholder="Source Publication Date"
              value={(editing.sourcePublicationDate || '').slice(0, 10)}
              onChange={(e) => setEditing({ ...editing, sourcePublicationDate: e.target.value })}
              className="px-3 py-2 border border-slate-300 text-sm"
            />
            <input
              type="date"
              placeholder="Last Verified Date"
              value={(editing.lastVerifiedAt || '').slice(0, 10)}
              onChange={(e) => setEditing({ ...editing, lastVerifiedAt: e.target.value })}
              className="px-3 py-2 border border-slate-300 text-sm"
            />
            <textarea
              rows={2}
              placeholder="Excerpt / Executive Summary (EN)"
              value={editing.excerptEn || ''}
              onChange={(e) => setEditing({ ...editing, excerptEn: e.target.value })}
              className="px-3 py-2 border border-slate-300 text-sm"
            />
            <textarea
              rows={2}
              dir="rtl"
              placeholder="ملخص المقال (AR)"
              value={editing.excerptAr || ''}
              onChange={(e) => setEditing({ ...editing, excerptAr: e.target.value })}
              className="px-3 py-2 border border-slate-300 text-sm"
            />
            <textarea
              rows={5}
              placeholder="Detailed Explanation (EN)"
              value={editing.bodyEn || ''}
              onChange={(e) => setEditing({ ...editing, bodyEn: e.target.value })}
              className="px-3 py-2 border border-slate-300 text-sm"
            />
            <textarea
              rows={5}
              dir="rtl"
              placeholder="الشرح التفصيلي (AR)"
              value={editing.bodyAr || ''}
              onChange={(e) => setEditing({ ...editing, bodyAr: e.target.value })}
              className="px-3 py-2 border border-slate-300 text-sm"
            />
            <textarea
              rows={3}
              placeholder="Practical Business Implications (EN)"
              value={editing.implicationsEn || ''}
              onChange={(e) => setEditing({ ...editing, implicationsEn: e.target.value })}
              className="px-3 py-2 border border-slate-300 text-sm"
            />
            <textarea
              rows={3}
              dir="rtl"
              placeholder="الآثار العملية على الشركات (AR)"
              value={editing.implicationsAr || ''}
              onChange={(e) => setEditing({ ...editing, implicationsAr: e.target.value })}
              className="px-3 py-2 border border-slate-300 text-sm"
            />
            <textarea
              rows={3}
              placeholder="Key Compliance Considerations (EN)"
              value={editing.complianceNotesEn || ''}
              onChange={(e) => setEditing({ ...editing, complianceNotesEn: e.target.value })}
              className="px-3 py-2 border border-slate-300 text-sm"
            />
            <textarea
              rows={3}
              dir="rtl"
              placeholder="اعتبارات الامتثال الرئيسية (AR)"
              value={editing.complianceNotesAr || ''}
              onChange={(e) => setEditing({ ...editing, complianceNotesAr: e.target.value })}
              className="px-3 py-2 border border-slate-300 text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-[#0B1F3A]">
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={Boolean(editing.featured)}
                onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
              />
              <span>Featured in Knowledge Center</span>
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={Boolean(editing.pinnedToHome)}
                onChange={(e) => setEditing({ ...editing, pinnedToHome: e.target.checked })}
              />
              <span>Pin to Homepage</span>
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={Boolean(editing.needsAmendmentReview)}
                onChange={(e) => setEditing({ ...editing, needsAmendmentReview: e.target.checked })}
              />
              <span>Flag for Amendment / Verification Review</span>
            </label>
          </div>

          <div className="flex items-center gap-3 pt-2 border-t border-slate-200">
            <button type="submit" className="px-5 py-2.5 bg-[#0B1F3A] hover:bg-[#174A8B] text-white text-xs font-semibold cursor-pointer">
              Save Article
            </button>
            <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 text-xs text-slate-600 cursor-pointer">
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Editorial Queue List */}
      {loading ? (
        <p className="py-10 text-center text-sm text-slate-500">Loading knowledge center library...</p>
      ) : filtered.length === 0 ? (
        <div className="border border-slate-200 bg-white p-10 text-center space-y-3">
          <p className="text-sm font-medium text-[#0B1F3A]">
            {rows.length === 0
              ? 'No articles stored yet. Click "Import Verified Draft Library" above to load all prepared Egyptian & OECD tax articles for review.'
              : 'No articles match the current filters.'}
          </p>
        </div>
      ) : (
        <div className="border border-slate-200 bg-white divide-y divide-slate-200">
          {filtered.map((art) => {
            const statusMeta = getArticleStatusMeta(art.status);
            const catMeta = getCategoryMeta(art.category);
            const freshness = evaluateArticleFreshness(art);
            return (
              <div key={art.id || art.slug} className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`text-[10.5px] font-semibold px-2 py-0.5 border ${statusMeta.badgeClass}`}>
                      {isAr ? statusMeta.labelAr : statusMeta.labelEn}
                    </span>
                    <span className="text-[11px] font-medium text-[#174A8B]">
                      {getContentTypeLabel(art.contentType, locale)}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {catMeta.code} · {isAr ? catMeta.shortAr : catMeta.shortEn}
                    </span>
                    {freshness.needsReview && (
                      <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-amber-800 bg-amber-50 border border-amber-300 px-2 py-0.5">
                        <AlertTriangle className="w-3 h-3" />
                        Review Flag
                      </span>
                    )}
                    {art.pinnedToHome && (
                      <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-[#5B21B6] bg-[#F3E8FF] px-2 py-0.5">
                        <Pin className="w-3 h-3" />
                        Home
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-semibold text-[#0B1F3A]">{isAr ? art.titleAr : art.titleEn}</p>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500">
                    <span className="font-mono">{art.slug}</span>
                    {art.sourceUrl && isSafeHttpUrl(art.sourceUrl) && (
                      <a
                        href={art.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#174A8B] hover:underline"
                      >
                        <span>{art.sourceName || 'Source'}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                    {art.lastVerifiedAt && <span>Verified: {art.lastVerifiedAt.slice(0, 10)}</span>}
                  </div>
                </div>

                {canEdit && (
                  <div className="flex flex-wrap items-center gap-2 shrink-0 text-xs">
                    <button
                      type="button"
                      onClick={() => void handleToggleFeatured(art)}
                      title="Toggle featured"
                      className={`p-1.5 border cursor-pointer ${
                        art.featured ? 'bg-amber-50 border-amber-400 text-amber-700' : 'border-slate-200 text-slate-400'
                      }`}
                    >
                      <Star className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleTogglePin(art)}
                      title="Toggle pin to homepage"
                      className={`p-1.5 border cursor-pointer ${
                        art.pinnedToHome ? 'bg-[#F3E8FF] border-[#5B21B6] text-[#5B21B6]' : 'border-slate-200 text-slate-400'
                      }`}
                    >
                      <Pin className="w-3.5 h-3.5" />
                    </button>
                    {art.status !== 'published' ? (
                      <button
                        type="button"
                        onClick={() => void quickStatusChange(art, 'published')}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Publish</span>
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => navigate(`/insights/${art.slug}`)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-[#174A8B] text-[#174A8B] font-semibold cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => void quickStatusChange(art, 'pending_review')}
                          className="px-2.5 py-1.5 border border-slate-300 text-slate-700 font-medium cursor-pointer"
                        >
                          Unpublish
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => setEditing(art)}
                      className="px-2.5 py-1.5 border border-slate-300 text-[#0B1F3A] font-medium cursor-pointer"
                    >
                      Edit
                    </button>
                    {art.status !== 'archived' && (
                      <button
                        type="button"
                        onClick={() => void quickStatusChange(art, 'archived')}
                        title="Archive"
                        className="p-1.5 border border-slate-200 text-slate-500 hover:text-[#0B1F3A] cursor-pointer"
                      >
                        <Archive className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {canAdmin && (
                      <button
                        type="button"
                        onClick={() => void handleDelete(art)}
                        title="Delete"
                        className="p-1.5 border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
