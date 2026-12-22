import { ArrowLeft, Compass } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SeoHead } from '../components/SeoHead';

export function NotFoundPage() {
  const { locale, navigate } = useApp();
  const isAr = locale === 'ar';

  return (
    <section className="bg-[#F8FAFC] py-24 sm:py-32 px-4 sm:px-6 lg:px-10">
      <SeoHead
        title={isAr ? 'الصفحة غير موجودة (404)' : 'Page Not Found (404)'}
        description={
          isAr
            ? 'تعذر العثور على الصفحة المطلوبة على موقع المصرية للاستشارات الضريبية (ETC).'
            : 'The requested page could not be found on the Egyptian Tax for Consultation (ETC) website.'
        }
      />
      <div className="max-w-2xl mx-auto bg-white border border-slate-200 p-10 sm:p-14 text-center shadow-sm">
        <div className="w-14 h-14 mx-auto mb-6 bg-[#071B34] text-[#C9A34E] flex items-center justify-center">
          <Compass className="w-7 h-7" strokeWidth={1.6} aria-hidden="true" />
        </div>
        <p className="font-mono text-xs font-semibold tracking-[0.2em] text-[#C9A34E] mb-3 tabular-nums">
          404
        </p>
        <h1 className="heading-balance text-2xl sm:text-3xl font-semibold text-[#071B34] mb-4">
          {isAr ? 'الصفحة المطلوبة غير موجودة' : 'Page Not Found'}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-8">
          {isAr
            ? 'ربما تم نقل هذا الرابط أو لم يعد متاحًا. يمكنك العودة إلى الصفحة الرئيسية أو استكشاف خدماتنا أو التواصل معنا مباشرة.'
            : 'This link may have moved or is no longer available. Return to the homepage, explore our services, or contact our team directly.'}
        </p>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#071B34] hover:bg-[#102B50] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
            <span>{isAr ? 'العودة إلى الرئيسية' : 'Back to Home'}</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('/services')}
            className="inline-flex items-center justify-center px-6 py-3 border border-slate-300 hover:border-[#071B34] text-[#071B34] text-sm font-medium transition-colors cursor-pointer"
          >
            {isAr ? 'استكشف خدماتنا' : 'Explore Services'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/contact')}
            className="inline-flex items-center justify-center px-6 py-3 bg-[#C9A34E] hover:bg-[#B8923E] text-[#071B34] text-sm font-semibold transition-colors cursor-pointer"
          >
            {isAr ? 'تواصل معنا' : 'Contact Us'}
          </button>
        </div>
      </div>
    </section>
  );
}
