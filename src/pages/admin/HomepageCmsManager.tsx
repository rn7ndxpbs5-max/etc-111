import { useEffect, useState } from 'react';
import { History, Pencil, RotateCcw, Save, Upload } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { SiteContentKey } from '../../types/domain';
import { EDITABLE_SECTION_META } from '../../utils/cmsHelpers';

export function HomepageCmsManager({ canEdit }: { canEdit: boolean }) {
  const { locale, cmsContent, refreshAdminCmsContent, mutateCmsContent, setEditWebsiteMode, navigate } = useApp();
  const isAr = locale === 'ar';

  const [selectedKey, setSelectedKey] = useState<SiteContentKey>('hero_headline');
  const [valEn, setValEn] = useState('');
  const [valAr, setValAr] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [enabled, setEnabled] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    void refreshAdminCmsContent();
  }, [refreshAdminCmsContent]);

  useEffect(() => {
    const block = cmsContent[selectedKey];
    setValEn(block?.draftEn ?? block?.valueEn ?? '');
    setValAr(block?.draftAr ?? block?.valueAr ?? '');
    setImageUrl(block?.draftImageUrl ?? block?.imageUrl ?? '');
    setEnabled(Boolean(block?.enabled));
    setFeedback(null);
  }, [selectedKey, cmsContent]);

  const meta = EDITABLE_SECTION_META.find((m) => m.key === selectedKey)!;
  const currentBlock = cmsContent[selectedKey];

  const runAction = async (
    action: 'save_draft' | 'publish' | 'restore' | 'discard_draft',
    versionId?: string
  ) => {
    if (!canEdit) return;
    setSaving(true);
    setFeedback(null);
    try {
      await mutateCmsContent(selectedKey, {
        action,
        valueEn: valEn,
        valueAr: valAr,
        ...(meta.supportsImage ? { imageUrl } : {}),
        ...(meta.supportsToggle ? { enabled } : {}),
        ...(versionId ? { versionId } : {}),
      });
      setFeedback(
        action === 'publish'
          ? 'Published to live website.'
          : action === 'restore'
            ? 'Restored previous version.'
            : action === 'save_draft'
              ? 'Draft saved privately.'
              : 'Draft discarded.'
      );
    } catch (e) {
      setFeedback(e instanceof Error ? e.message : 'Update failed.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-[#0B1F3A]">
            {isAr ? 'إدارة محتوى الموقع والصفحة الرئيسية' : 'Website Sections & Homepage CMS'}
          </h2>
          <p className="text-xs text-slate-600 mt-1">
            {isAr
              ? 'عدّل نصوص الواجهة الرئيسية وشريط الإعلانات وصفحة عن الشركة والتذييل مع حفظ المسودات وسجل الإصدارات.'
              : 'Manage hero headings, announcement banner, hero image, About Us statements, and footer copy with drafts and version rollback.'}
          </p>
        </div>
        {canEdit && (
          <button
            type="button"
            onClick={() => {
              setEditWebsiteMode(true);
              navigate('/');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-xs font-semibold cursor-pointer shrink-0"
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>{isAr ? 'تعديل مباشر على الموقع' : 'Open Inline Website Editor'}</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 border border-slate-200 bg-white divide-y divide-slate-100">
          {EDITABLE_SECTION_META.map((sec) => {
            const b = cmsContent[sec.key];
            const hasDraft = Boolean(b?.draftEn || b?.draftAr || b?.draftImageUrl);
            return (
              <button
                key={sec.key}
                type="button"
                onClick={() => setSelectedKey(sec.key)}
                className={`w-full text-start px-4 py-3 text-xs flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                  selectedKey === sec.key ? 'bg-[#0B1F3A] text-white' : 'text-[#0B1F3A] hover:bg-slate-50'
                }`}
              >
                <span className="font-medium">{isAr ? sec.labelAr : sec.labelEn}</span>
                <div className="flex items-center gap-1.5 shrink-0">
                  {hasDraft && (
                    <span className="text-[10px] px-1.5 py-0.5 bg-amber-100 text-amber-800 font-semibold">
                      Draft
                    </span>
                  )}
                  {b?.status === 'published' && (
                    <span className="text-[10px] px-1.5 py-0.5 bg-emerald-100 text-emerald-800 font-semibold">
                      Live
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-8 border border-slate-200 bg-white p-6 space-y-5">
          <div>
            <p className="text-[11px] font-mono text-slate-500">{meta.key}</p>
            <h3 className="text-base font-semibold text-[#0B1F3A]">
              {isAr ? meta.labelAr : meta.labelEn}
            </h3>
          </div>

          {meta.supportsToggle && (
            <label className="flex items-center gap-2.5 text-sm font-medium text-[#0B1F3A]">
              <input
                type="checkbox"
                checked={enabled}
                onChange={(e) => setEnabled(e.target.checked)}
                className="w-4 h-4 accent-[#5B21B6]"
              />
              <span>{isAr ? 'تفعيل عرض شريط الإعلانات بالصفحة الرئيسية' : 'Show announcement banner on homepage'}</span>
            </label>
          )}

          {meta.supportsImage && (
            <div>
              <label className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">
                Hero Image URL (https://...)
              </label>
              <input
                type="url"
                dir="ltr"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://..."
                className="w-full px-3 py-2 border border-slate-300 text-sm font-mono"
              />
            </div>
          )}

          {!meta.supportsImage && (
            <>
              <div>
                <label className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">English Content</label>
                {meta.multiline ? (
                  <textarea
                    rows={4}
                    dir="ltr"
                    value={valEn}
                    onChange={(e) => setValEn(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 text-sm"
                  />
                ) : (
                  <input
                    type="text"
                    dir="ltr"
                    value={valEn}
                    onChange={(e) => setValEn(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 text-sm"
                  />
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">Arabic Content (العربية)</label>
                {meta.multiline ? (
                  <textarea
                    rows={4}
                    dir="rtl"
                    value={valAr}
                    onChange={(e) => setValAr(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 text-sm"
                  />
                ) : (
                  <input
                    type="text"
                    dir="rtl"
                    value={valAr}
                    onChange={(e) => setValAr(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 text-sm"
                  />
                )}
              </div>
            </>
          )}

          {feedback && (
            <p className="text-xs text-[#174A8B] bg-blue-50 border border-blue-200 px-3 py-2">{feedback}</p>
          )}

          {canEdit && (
            <div className="flex flex-wrap items-center gap-2.5 pt-3 border-t border-slate-200">
              <button
                type="button"
                disabled={saving}
                onClick={() => void runAction('save_draft')}
                className="inline-flex items-center gap-1.5 px-4 py-2 border border-slate-300 text-xs font-semibold text-[#0B1F3A] hover:bg-slate-50 cursor-pointer disabled:opacity-60"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Draft</span>
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => void runAction('publish')}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0B1F3A] hover:bg-[#174A8B] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Publish Live</span>
              </button>
              {(currentBlock?.draftEn || currentBlock?.draftAr || currentBlock?.draftImageUrl) && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void runAction('discard_draft')}
                  className="px-3 py-2 text-xs text-red-700 hover:underline cursor-pointer"
                >
                  Discard Draft
                </button>
              )}
            </div>
          )}

          {currentBlock?.versions && currentBlock.versions.length > 0 && (
            <div className="pt-4 border-t border-slate-200 space-y-2">
              <h4 className="text-xs font-semibold text-[#0B1F3A] inline-flex items-center gap-1.5">
                <History className="w-3.5 h-3.5 text-[#5B21B6]" />
                <span>Version History</span>
              </h4>
              <ul className="space-y-2">
                {currentBlock.versions.map((ver) => (
                  <li
                    key={ver.versionId}
                    className="flex items-center justify-between gap-3 p-2.5 bg-slate-50 border border-slate-200 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] text-slate-500">
                        {ver.savedAt.slice(0, 16).replace('T', ' ')} · {ver.savedBy}
                      </p>
                      <p className="truncate text-[#0B1F3A]">{ver.valueEn || ver.valueAr || ver.imageUrl}</p>
                    </div>
                    {canEdit && (
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => void runAction('restore', ver.versionId)}
                        className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 border border-[#174A8B] text-[#174A8B] hover:bg-[#174A8B] hover:text-white text-[11px] font-semibold cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Restore</span>
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
