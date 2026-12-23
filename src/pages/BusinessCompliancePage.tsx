import { useEffect, useMemo, useState } from 'react';
import {
  CheckSquare,
  ClipboardCheck,
  RotateCcw,
  ShieldAlert,
  Square,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  CHECKLIST_DISCLAIMER,
  getPublishedComplianceModules,
} from '../data/resourcesCatalog';
import { SeoHead } from '../components/SeoHead';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { ResourcesSubNav } from '../components/ResourcesSubNav';
import { RelatedServicesStrip } from '../components/RelatedServicesStrip';

const STORAGE_KEY = 'etc_compliance_checklist_v1';

function readStoredChecked(): Record<string, boolean> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, boolean>;
    }
    return {};
  } catch {
    return {};
  }
}

export function BusinessCompliancePage() {
  const { locale, t } = useApp();
  const isAr = locale === 'ar';

  const modules = useMemo(() => getPublishedComplianceModules(), []);
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>(() =>
    typeof window !== 'undefined' ? readStoredChecked() : {}
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(checkedMap));
    } catch {
      // Ignore storage quota or private browsing errors
    }
  }, [checkedMap]);

  useEffect(() => {
    const hash = window.location.hash.replace(/^#/, '').trim();
    if (!hash) return;
    const el = document.getElementById(decodeURIComponent(hash));
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const totalItems = useMemo(
    () => modules.reduce((sum, m) => sum + m.checklist.length, 0),
    [modules]
  );

  const completedTotal = useMemo(
    () =>
      modules.reduce(
        (sum, m) => sum + m.checklist.filter((item) => Boolean(checkedMap[item.id])).length,
        0
      ),
    [modules, checkedMap]
  );

  const overallPercent = totalItems > 0 ? Math.round((completedTotal / totalItems) * 100) : 0;

  const toggleItem = (id: string) => {
    setCheckedMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const resetModule = (moduleItemIds: string[]) => {
    setCheckedMap((prev) => {
      const next = { ...prev };
      for (const id of moduleItemIds) delete next[id];
      return next;
    });
  };

  const resetAll = () => {
    setCheckedMap({});
  };

  const pageTitle = isAr
    ? 'الامتثال الضريبي والمحاسبي | المصرية للاستشارات الضريبية (ETC)'
    : 'Business Compliance | Egyptian Tax for Consultation (ETC)';
  const pageDesc = isAr
    ? 'وحدات تنظيمية تفاعلية لتنظيم المستندات وإدارة السجلات المحاسبية والتحضير للإقرارات الضريبية والرقابة الداخلية والجاهزية للفحص.'
    : 'Interactive educational compliance modules covering documentation organization, accounting records, tax filing preparation, internal controls, and audit readiness.';

  return (
    <div className="bg-white text-[#172033]">
      <SeoHead title={pageTitle} description={pageDesc} />

      <section className="relative bg-[#071B34] text-white py-16 lg:py-20 border-b-2 border-[#C9A34E]/60 overflow-hidden">
        <div
          className="absolute inset-0 bg-[radial-gradient(circle_at_85%_20%,rgba(201,163,78,0.14),transparent_45%)] pointer-events-none"
          aria-hidden="true"
        />
        <div className="relative max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
          <Breadcrumbs
            items={[
              { label: t.nav.home, to: '/' },
              { label: isAr ? 'الموارد' : 'Resources', to: '/resources' },
              { label: isAr ? 'الامتثال الضريبي والمحاسبي' : 'Business Compliance' },
            ]}
          />
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C9A34E] mb-3">
            <ClipboardCheck className="w-4 h-4" aria-hidden="true" />
            <span>{isAr ? 'أداة مراجعة داخلية تثقيفية' : 'BUSINESS COMPLIANCE HUB'}</span>
          </div>
          <h1 className="heading-balance text-[clamp(2rem,3.6vw,3.1rem)] font-semibold leading-tight max-w-3xl mb-4">
            {isAr
              ? 'الامتثال الضريبي والمحاسبي وقوائم الجاهزية'
              : 'Business Compliance & Readiness Checklists'}
          </h1>
          <p className="text-base text-slate-200 max-w-2xl leading-relaxed mb-8">{pageDesc}</p>

          <div className="max-w-xl bg-[#0B2344] border border-[#C9A34E]/35 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
              <span className="text-xs font-semibold text-[#E7D5A3]">
                {isAr ? 'تقدم المراجعة الذاتية المحفوظ محليًا' : 'Your Local Preparation Progress'}
              </span>
              <span className="text-xs font-semibold text-white">
                {completedTotal} / {totalItems} ({overallPercent}%)
              </span>
            </div>
            <div className="w-full h-2 bg-white/10 overflow-hidden mb-3">
              <div
                className="h-full bg-[#C9A34E] transition-all duration-300"
                style={{ width: `${overallPercent}%` }}
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-300">
              <span>
                {isAr
                  ? 'يُحفظ تقدمك تلقائيًا على هذا المتصفح فقط دون إرسال أي بيانات.'
                  : 'Progress saves locally in your browser only. Nothing is transmitted.'}
              </span>
              {completedTotal > 0 && (
                <button
                  type="button"
                  onClick={resetAll}
                  className="inline-flex items-center gap-1 text-[#E7D5A3] hover:text-white font-semibold cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" aria-hidden="true" />
                  <span>{isAr ? 'إعادة ضبط الكل' : 'Reset all'}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      <ResourcesSubNav activePath="/resources/business-compliance" />

      <section className="py-12 lg:py-16">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="mb-10 bg-[#F8FAFC] border-s-4 border-[#C9A34E] p-5 flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-[#C9A34E] shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              {CHECKLIST_DISCLAIMER[locale]}
            </p>
          </div>

          <div className="space-y-8">
            {modules.map((mod) => {
              const modDone = mod.checklist.filter((item) => Boolean(checkedMap[item.id])).length;
              const modTotal = mod.checklist.length;
              const modPct = modTotal > 0 ? Math.round((modDone / modTotal) * 100) : 0;
              const considerations = isAr ? mod.considerations_ar : mod.considerations_en;

              return (
                <article
                  key={mod.id}
                  id={mod.slug}
                  className="scroll-mt-36 bg-white border border-slate-200"
                >
                  <div className="bg-[#071B34] text-white px-6 sm:px-8 py-5 flex flex-wrap items-center justify-between gap-4 border-b border-[#C9A34E]/50">
                    <div className="flex items-center gap-3.5">
                      <span className="w-10 h-10 bg-[#C9A34E] text-[#071B34] text-sm font-bold flex items-center justify-center shrink-0">
                        {mod.moduleCode}
                      </span>
                      <div>
                        <h2 className="text-lg sm:text-xl font-semibold text-white">
                          {isAr ? mod.title_ar : mod.title_en}
                        </h2>
                        <p className="text-xs text-slate-300 mt-0.5">
                          {isAr ? mod.summary_ar : mod.summary_en}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-end">
                        <div className="text-xs font-semibold text-[#E7D5A3]">
                          {modDone}/{modTotal} ({modPct}%)
                        </div>
                        <div className="w-24 h-1.5 bg-white/15 mt-1 overflow-hidden">
                          <div
                            className="h-full bg-[#C9A34E] transition-all duration-300"
                            style={{ width: `${modPct}%` }}
                          />
                        </div>
                      </div>
                      {modDone > 0 && (
                        <button
                          type="button"
                          onClick={() => resetModule(mod.checklist.map((i) => i.id))}
                          aria-label={
                            isAr ? `إعادة ضبط وحدة ${mod.title_ar}` : `Reset ${mod.title_en}`
                          }
                          className="p-2 text-slate-300 hover:text-[#E7D5A3] transition-colors cursor-pointer"
                        >
                          <RotateCcw className="w-4 h-4" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
                    <div className="lg:col-span-5">
                      <p className="text-sm text-slate-700 leading-relaxed mb-5">
                        {isAr ? mod.body_ar : mod.body_en}
                      </p>
                      <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#071B34] mb-3">
                        {isAr ? 'اعتبارات تنظيمية رئيسية' : 'Key Considerations'}
                      </h3>
                      <ul className="space-y-2 text-sm text-slate-600">
                        {considerations.map((note, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span
                              className="w-1.5 h-1.5 rounded-full bg-[#C9A34E] shrink-0 mt-2"
                              aria-hidden="true"
                            />
                            <span>{note}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="lg:col-span-7">
                      <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#071B34] mb-3">
                        {isAr
                          ? 'قائمة التحقق التفاعلية (انقر للتأشير)'
                          : 'Interactive Preparation Checklist'}
                      </h3>
                      <ul className="divide-y divide-slate-200 border border-slate-200">
                        {mod.checklist.map((item) => {
                          const checked = Boolean(checkedMap[item.id]);
                          return (
                            <li key={item.id}>
                              <button
                                type="button"
                                role="checkbox"
                                aria-checked={checked}
                                onClick={() => toggleItem(item.id)}
                                className={`w-full text-start p-4 flex items-start gap-3 transition-colors cursor-pointer ${
                                  checked
                                    ? 'bg-[#F8FAFC] text-slate-500'
                                    : 'bg-white hover:bg-[#F8FAFC] text-[#172033]'
                                }`}
                              >
                                {checked ? (
                                  <CheckSquare
                                    className="w-5 h-5 text-[#C9A34E] shrink-0 mt-0.5"
                                    aria-hidden="true"
                                  />
                                ) : (
                                  <Square
                                    className="w-5 h-5 text-slate-400 shrink-0 mt-0.5"
                                    aria-hidden="true"
                                  />
                                )}
                                <span
                                  className={`text-sm leading-relaxed ${
                                    checked ? 'line-through' : ''
                                  }`}
                                >
                                  {isAr ? item.text_ar : item.text_en}
                                </span>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  </div>

                  <div className="px-6 sm:px-8 pb-6">
                    <RelatedServicesStrip divisionIds={mod.relatedServiceIds} compact />
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <RelatedServicesStrip
        divisionIds={[
          'business-compliance',
          'tax-services',
          'accounting-bookkeeping',
          'audit-assurance',
          'outsourced-cfo',
          'social-insurance',
        ]}
      />
    </div>
  );
}
