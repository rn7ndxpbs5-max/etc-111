import { useApp } from '../context/AppContext';
import { SeoHead } from '../components/SeoHead';

interface LegalPageProps {
  mode: 'privacy' | 'terms';
}

export function LegalPage({ mode }: LegalPageProps) {
  const { locale, siteSettings } = useApp();
  const isPrivacy = mode === 'privacy';

  const title = isPrivacy
    ? locale === 'ar' ? 'سياسة الخصوصية' : 'Privacy Policy'
    : locale === 'ar' ? 'شروط الاستخدام' : 'Terms of Use';

  return (
    <div className="bg-white text-[#172033]">
      <SeoHead title={title} description={title} />
      <section className="bg-[#0B1F3A] text-white py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <h1 className="text-3xl font-semibold">{title}</h1>
        </div>
      </section>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-14 space-y-6 text-[15px] text-slate-700 leading-[1.8]">
        {isPrivacy ? (
          locale === 'ar' ? (
            <>
              <p>تحترم {siteSettings.brandName} ({siteSettings.legalName}) خصوصية زوارها وتقتصر معالجة البيانات المقدمة عبر نماذج طلب العروض والتواصل والتوظيف على الرد المهني ومراجعة الطلبات فقط.</p>
              <p>يتم حفظ المستندات المرفقة في مساحة تخزين خاصة غير متاحة للعامة، ولا تتم مشاركة بيانات العملاء مع أطراف خارجية غير مصرح لها.</p>
              <p>للاستفسار عن البيانات الشخصية أو طلب تحديثها، يرجى التواصل عبر البريد الرسمي: {siteSettings.officialEmail}.</p>
            </>
          ) : (
            <>
              <p>{siteSettings.brandName} ({siteSettings.legalName}) collects information submitted via Request for Proposal, Contact, and Careers forms solely to review inquiries and respond professionally.</p>
              <p>Supporting documents are stored privately outside public static directories. Client requests and contact messages are restricted strictly to authorized personnel.</p>
              <p>To request updates or deletion of submitted information, contact {siteSettings.officialEmail}.</p>
            </>
          )
        ) : locale === 'ar' ? (
          <>
            <p>المحتوى المنشور على هذا الموقع لأغراض تعريفية عامة ولا يُعد استشارة ضريبية أو قانونية أو محاسبية ملزمة. يتم توثيق أي خدمات تنظيمية أو مقترحة بوضوح لحين اعتماد الإدارة.</p>
            <p>لا تنطوي أي معلومة على ضمان لنتائج ضريبية محددة أو ادعاء بترخيص خدمات منظمة لم يتم التحقق منها.</p>
          </>
        ) : (
          <>
            <p>Information on this website is provided for general corporate overview purposes and does not constitute binding tax, legal, or accounting advice.</p>
            <p>Proposed expansion services and regulated audit categories remain subject to formal verification and owner approval prior to active engagement. No guaranteed tax savings or statutory outcomes are implied.</p>
          </>
        )}
      </div>
    </div>
  );
}
