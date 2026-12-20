import React, { useState } from 'react';
import { History, Pencil, RotateCcw, Save, Upload, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { SiteContentKey } from '../types/domain';
import { canEditContent } from '../utils/catalogHelpers';
import { EDITABLE_SECTION_META, resolveSiteContentValue } from '../utils/cmsHelpers';

interface EditableRegionProps {
  contentKey: SiteContentKey;
  fallback: string;
  children?: (value: string) => React.ReactNode;
  multiline?: boolean;
  className?: string;
}

export function EditableRegion({
  contentKey,
  fallback,
  children,
  multiline = false,
  className = '',
}: EditableRegionProps) {
  const {
    locale,
    cmsContent,
    isAuthenticatedAdmin,
    activeAdminRole,
    adminMode,
    editWebsiteMode,
    previewDraftMode,
    mutateCmsContent,
  } = useApp();

  const isAr = locale === 'ar';
  const canEditSite = isAuthenticatedAdmin && canEditContent(activeAdminRole);
  const block = cmsContent[contentKey];
  const resolved = resolveSiteContentValue(
    cmsContent,
    contentKey,
    locale,
    fallback,
    canEditSite && previewDraftMode
  );

  const [open, setOpen] = useState(false);
  const [valEn, setValEn] = useState('');
  const [valAr, setValAr] = useState('');
  const [enabled, setEnabled] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const meta = EDITABLE_SECTION_META.find((m) => m.key === contentKey);
  const showEditChrome = canEditSite && adminMode && editWebsiteMode;

  const openEditor = () => {
    setValEn(block?.draftEn ?? block?.valueEn ?? (locale === 'en' ? fallback : ''));
    setValAr(block?.draftAr ?? block?.valueAr ?? (locale === 'ar' ? fallback : ''));
    setEnabled(Boolean(block?.enabled));
    setFeedback(null);
    setOpen(true);
  };

  const runAction = async (
    action: 'save_draft' | 'publish' | 'restore' | 'discard_draft',
    versionId?: string
  ) => {
    setSaving(true);
    setFeedback(null);
    try {
      await mutateCmsContent(contentKey, {
        action,
        valueEn: valEn,
        valueAr: valAr,
        ...(meta?.supportsToggle ? { enabled } : {}),
        ...(versionId ? { versionId } : {}),
      });
      if (action === 'publish' || action === 'restore') {
        setOpen(false);
      } else if (action === 'save_draft') {
        setFeedback(isAr ? 'تم حفظ المسودة.' : 'Draft saved.');
      } else {
        setOpen(false);
      }
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : isAr ? 'تعذر الحفظ.' : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const rendered = children ? children(resolved) : resolved;

  if (!showEditChrome) {
    return <>{rendered}</>;
  }

  return (
    <>
      <span
        className={`relative group inline-block max-w-full border border-dashed border-[#5B21B6]/70 bg-[#F3E8FF]/10 hover:bg-[#F3E8FF]/20 transition-colors ${className}`}
      >
        {rendered}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            openEditor();
          }}
          className="ms-2 inline-flex items-center gap-1 px-2 py-0.5 bg-[#5B21B6] text-white text-[10px] font-semibold uppercase tracking-wide align-middle shadow cursor-pointer"
        >
          <Pencil className="w-2.5 h-2.5" />
          <span>{isAr ? 'تعديل' : 'Edit'}</span>
        </button>
      </span>

      {open && (
        <div
          className="fixed inset-0 z-[80] bg-[#0B1F3A]/70 backdrop-blur-xs flex items-center justify-center p-4 text-start"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <div className="w-full max-w-2xl bg-white text-[#172033] border border-slate-200 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 bg-[#0B1F3A] text-white flex items-center justify-between gap-4">
              <div>
                <p className="text-[10px] uppercase tracking-wider text-[#D8B4FE] font-semibold">
                  {isAr ? 'التحرير المباشر للمحتوى' : 'Inline Content Editor'}
                </p>
                <h3 className="text-base font-semibold">
                  {meta ? (isAr ? meta.labelAr : meta.labelEn) : contentKey}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="w-8 h-8 inline-flex items-center justify-center text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {meta?.supportsToggle && (
                <label className="flex items-center gap-2.5 text-sm font-medium text-[#0B1F3A]">
                  <input
                    type="checkbox"
                    checked={enabled}
                    onChange={(e) => setEnabled(e.target.checked)}
                    className="w-4 h-4 accent-[#5B21B6]"
                  />
                  <span>{isAr ? 'تفعيل عرض الشريط في الصفحة الرئيسية' : 'Display banner on homepage'}</span>
                </label>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">
                  English Content
                </label>
                {multiline ? (
                  <textarea
                    rows={4}
                    value={valEn}
                    onChange={(e) => setValEn(e.target.value)}
                    dir="ltr"
                    className="w-full px-3.5 py-2.5 border border-slate-300 text-sm focus:outline-none focus:border-[#174A8B]"
                  />
                ) : (
                  <input
                    type="text"
                    value={valEn}
                    onChange={(e) => setValEn(e.target.value)}
                    dir="ltr"
                    className="w-full px-3.5 py-2.5 border border-slate-300 text-sm focus:outline-none focus:border-[#174A8B]"
                  />
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">
                  المحتوى العربي (Arabic Content)
                </label>
                {multiline ? (
                  <textarea
                    rows={4}
                    value={valAr}
                    onChange={(e) => setValAr(e.target.value)}
                    dir="rtl"
                    className="w-full px-3.5 py-2.5 border border-slate-300 text-sm focus:outline-none focus:border-[#174A8B]"
                  />
                ) : (
                  <input
                    type="text"
                    value={valAr}
                    onChange={(e) => setValAr(e.target.value)}
                    dir="rtl"
                    className="w-full px-3.5 py-2.5 border border-slate-300 text-sm focus:outline-none focus:border-[#174A8B]"
                  />
                )}
              </div>

              {feedback && (
                <p className="text-xs font-medium text-[#174A8B] bg-blue-50 border border-blue-200 px-3 py-2">
                  {feedback}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-200">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => void runAction('save_draft')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-slate-300 text-xs font-semibold text-[#0B1F3A] hover:bg-slate-50 cursor-pointer disabled:opacity-60"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{isAr ? 'حفظ مسودة' : 'Save Draft'}</span>
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => void runAction('publish')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0B1F3A] hover:bg-[#174A8B] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{isAr ? 'نشر التعديلات' : 'Publish'}</span>
                  </button>
                </div>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setOpen(false)}
                  className="px-3.5 py-2 text-xs font-medium text-slate-600 hover:text-[#0B1F3A] cursor-pointer"
                >
                  {isAr ? 'إلغاء' : 'Cancel'}
                </button>
              </div>

              {block?.versions && block.versions.length > 0 && (
                <div className="pt-4 border-t border-slate-200 space-y-2">
                  <h4 className="text-xs font-semibold text-[#0B1F3A] inline-flex items-center gap-1.5">
                    <History className="w-3.5 h-3.5 text-[#5B21B6]" />
                    <span>{isAr ? 'الإصدارات السابقة' : 'Previous Versions'}</span>
                  </h4>
                  <ul className="space-y-2 max-h-40 overflow-y-auto">
                    {block.versions.slice(0, 5).map((ver) => (
                      <li
                        key={ver.versionId}
                        className="flex items-center justify-between gap-3 p-2.5 bg-slate-50 border border-slate-200 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="font-mono text-[10px] text-slate-500">
                            {ver.savedAt.slice(0, 16).replace('T', ' ')} · {ver.savedBy}
                          </p>
                          <p className="truncate text-[#0B1F3A]">
                            {isAr ? ver.valueAr || ver.valueEn : ver.valueEn || ver.valueAr}
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => void runAction('restore', ver.versionId)}
                          className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 border border-[#174A8B] text-[#174A8B] hover:bg-[#174A8B] hover:text-white text-[11px] font-semibold cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>{isAr ? 'استعادة' : 'Restore'}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
