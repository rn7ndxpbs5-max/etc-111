import { useApp } from '../context/AppContext';
import { SeoHead } from '../components/SeoHead';
import { Breadcrumbs } from '../components/Breadcrumbs';

interface LegalPageProps {
  mode: 'privacy' | 'terms';
}

export function LegalPage({ mode }: LegalPageProps) {
  const { locale, t, siteSettings } = useApp();
  const isPrivacy = mode === 'privacy';
  const officialEmail = siteSettings.officialEmail || 'etc@etc-et.com';
  const firmName =
    locale === 'ar'
      ? 'المصرية للاستشارات الضريبية (ETC)'
      : 'Egyptian Tax for Consultation (ETC)';

  const title = isPrivacy
    ? locale === 'ar'
      ? 'سياسة الخصوصية'
      : 'Privacy Policy'
    : locale === 'ar'
      ? 'شروط الاستخدام'
      : 'Terms of Use';

  const description = isPrivacy
    ? locale === 'ar'
      ? 'كيف تجمع المصرية للاستشارات الضريبية (ETC) البيانات الشخصية وتستخدمها وتحميها وفقًا لقانون حماية البيانات الشخصية المصري رقم 151 لسنة 2020.'
      : 'How Egyptian Tax for Consultation (ETC) collects, uses, retains, and safeguards personal data in line with Egyptian Personal Data Protection Law No. 151 of 2020.'
    : locale === 'ar'
      ? 'الشروط العامة لاستخدام موقع المصرية للاستشارات الضريبية (ETC) ونطاق المعلومات المعروضة عليه.'
      : 'General terms governing access to and use of the Egyptian Tax for Consultation (ETC) website and its published information.';

  return (
    <div className="bg-white text-[#172033]">
      <SeoHead title={title} description={description} />
      <section className="bg-[#071B34] text-white py-16 border-b border-[#C9A34E]/60">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <Breadcrumbs items={[{ label: t.nav.home, to: '/' }, { label: title }]} />
          <h1 className="text-3xl sm:text-4xl font-semibold">{title}</h1>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-14 space-y-8 text-[15px] text-slate-700 leading-[1.85]">
        {isPrivacy ? (
          locale === 'ar' ? (
            <>
              <p>
                تلتزم {firmName} بحماية خصوصيتك ومعالجة بياناتك الشخصية وفقًا لأحكام قانون حماية
                البيانات الشخصية المصري رقم <bdi dir="ltr">151</bdi> لسنة{' '}
                <bdi dir="ltr">2020</bdi>. توضح هذه السياسة طبيعة البيانات التي تُجمع عبر الموقع
                وكيفية استخدامها وحفظها وحقوقك بشأنها.
              </p>

              <section className="space-y-2">
                <h2 className="text-xl font-semibold text-[#071B34]">1. البيانات التي نجمعها</h2>
                <p>
                  عند تواصلك معنا عبر البريد الإلكتروني أو الهاتف أو واتساب أو أي من قنوات التواصل
                  الرسمية المعلنة على الموقع، قد تشارك معنا بيانات تشمل الاسم الكامل، والمسمى
                  الوظيفي، واسم الشركة، والبريد الإلكتروني، ورقم الهاتف، وتفاصيل الاستفسار، وأي
                  مستندات تختار إرسالها طوعًا. كما قد تُجمع بيانات تقنية أساسية لضمان أمن الموقع
                  وأدائه.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-xl font-semibold text-[#071B34]">2. الغرض من المعالجة</h2>
                <p>
                  تُستخدم بياناتك للرد على استفساراتك، وإعداد عروض الخدمات، وتقييم نطاق العمل
                  المطلوب، وتأمين الموقع ضد إساءة الاستخدام، والالتزام بالمتطلبات القانونية
                  والتنظيمية السارية في جمهورية مصر العربية.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-xl font-semibold text-[#071B34]">3. مدة الاحتفاظ بالبيانات</h2>
                <p>
                  نحتفظ ببياناتك الشخصية فقط للمدة اللازمة لتحقيق الغرض الذي جُمعت من أجله، أو
                  للمدة التي تقتضيها الالتزامات القانونية والمهنية المعمول بها، ثم تُحذف أو تُزال
                  هويتها بصورة آمنة.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-xl font-semibold text-[#071B34]">4. مشاركة البيانات وحمايتها</h2>
                <p>
                  لا نبيع بياناتك الشخصية ولا نشاركها لأغراض تسويقية خارجية. يقتصر الوصول إلى
                  البيانات والمرفقات على الفريق المعني ومقدمي الخدمات التقنية اللازمين لتشغيل
                  الموقع وإرسال الإشعارات وفق ضوابط سرية مناسبة. كما تُطبّق ضوابط أمنية وتقنية
                  لحماية البيانات من الوصول غير المصرح به.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-xl font-semibold text-[#071B34]">5. ملفات تعريف الارتباط</h2>
                <p>
                  يستخدم الموقع ملفات تعريف ارتباط وتخزين محلي أساسي لحفظ تفضيل اللغة وتأمين
                  الاستخدام السليم للصفحات. يمكنك التحكم في ملفات تعريف الارتباط من خلال إعدادات
                  متصفحك.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-xl font-semibold text-[#071B34]">6. حقوقك</h2>
                <p>
                  وفقًا لقانون حماية البيانات الشخصية رقم <bdi dir="ltr">151</bdi> لسنة{' '}
                  <bdi dir="ltr">2020</bdi>، يحق لك طلب الاطلاع على بياناتك الشخصية أو تصحيحها أو
                  تحديثها أو حذفها أو سحب موافقتك على معالجتها متى انطبق ذلك. لتقديم أي طلب،
                  تواصل معنا عبر:{' '}
                  <a
                    href={`mailto:${officialEmail}`}
                    className="text-[#1E4E8C] underline underline-offset-4"
                  >
                    <bdi dir="ltr">{officialEmail}</bdi>
                  </a>
                  .
                </p>
              </section>
            </>
          ) : (
            <>
              <p>
                {firmName} is committed to protecting your privacy and processing personal data in
                accordance with Egyptian Personal Data Protection Law No. 151 of 2020. This policy
                explains what data we collect through this website, how we use and retain it, and
                your rights regarding that data.
              </p>

              <section className="space-y-2">
                <h2 className="text-xl font-semibold text-[#071B34]">1. Data We Collect</h2>
                <p>
                  When you contact us by email, telephone, WhatsApp, or any official channel listed
                  on this website, you may voluntarily provide your name, job title, company name,
                  email address, phone number, inquiry details, and any supporting documents you
                  choose to share. Basic technical data may also be processed to maintain site
                  security and reliability.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-xl font-semibold text-[#071B34]">2. Purpose of Processing</h2>
                <p>
                  We process your information solely to respond to inquiries, prepare service
                  proposals, scope potential engagements, safeguard the website against misuse, and
                  comply with applicable legal and regulatory obligations in Egypt.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-xl font-semibold text-[#071B34]">3. Data Retention</h2>
                <p>
                  Personal data is retained only for as long as necessary to fulfill the purpose for
                  which it was collected or to meet applicable legal, tax, or professional
                  obligations, after which it is securely deleted or anonymized.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-xl font-semibold text-[#071B34]">4. Sharing & Security</h2>
                <p>
                  We do not sell your personal data or share it for external marketing. Access is
                  restricted to authorized personnel and essential technical infrastructure
                  providers supporting website hosting and email delivery under confidentiality
                  controls. Appropriate technical and organizational safeguards are applied to
                  protect submitted records and attachments.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-xl font-semibold text-[#071B34]">5. Cookies</h2>
                <p>
                  The website uses essential cookies and local storage to remember language
                  preferences and support reliable page operation. You may manage or disable cookies
                  through your browser settings.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-xl font-semibold text-[#071B34]">6. Your Rights</h2>
                <p>
                  Under Law No. 151 of 2020, you have the right to request access to, correction of,
                  update of, or deletion of your personal data, and to withdraw consent where
                  applicable. To exercise these rights, please email{' '}
                  <a
                    href={`mailto:${officialEmail}`}
                    className="text-[#1E4E8C] underline underline-offset-4"
                  >
                    <bdi dir="ltr">{officialEmail}</bdi>
                  </a>
                  .
                </p>
              </section>
            </>
          )
        ) : locale === 'ar' ? (
          <>
            <section className="space-y-2">
              <h2 className="text-xl font-semibold text-[#071B34]">1. طبيعة المعلومات المنشورة</h2>
              <p>
                يُقدّم المحتوى المنشور على موقع {firmName} لأغراض تعريفية ومعلوماتية عامة فقط، ولا
                يُعد استشارة ضريبية أو قانونية أو محاسبية ملزمة. ينبغي عدم الاعتماد على هذه
                المعلومات وحدها لاتخاذ قرارات مالية أو ضريبية أو قانونية دون مراجعة مهنية متخصصة
                تراعي وقائع حالتك.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-xl font-semibold text-[#071B34]">2. نشوء العلاقة المهنية</h2>
              <p>
                لا يؤدي تصفح هذا الموقع أو التواصل معنا عبر قنواته الرسمية إلى نشوء علاقة عميل
                ومستشار مع {firmName}. تنشأ العلاقة المهنية ويُحدد نطاق العمل والأتعاب والمسؤوليات
                حصرًا بموجب خطاب ارتباط رسمي موقّع بين الطرفين.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-xl font-semibold text-[#071B34]">3. عدم ضمان النتائج</h2>
              <p>
                تخضع المسائل الضريبية والمحاسبية والقانونية للتشريعات السارية وتفسيرات الجهات
                المختصة وظروف كل حالة. لا يتضمن أي جزء من هذا الموقع ضمانًا لتحقيق نتائج ضريبية أو
                تنظيمية محددة.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-xl font-semibold text-[#071B34]">4. الملكية الفكرية والاستخدام</h2>
              <p>
                جميع النصوص والعناصر التعريفية والشعارات المنشورة على الموقع مملوكة لـ {firmName}{' '}
                أو مستخدمة بتصريح مناسب، ولا يجوز نسخها أو إعادة نشرها لأغراض تجارية دون إذن خطي
                مسبق.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-xl font-semibold text-[#071B34]">5. القانون الواجب التطبيق</h2>
              <p>
                تخضع شروط الاستخدام هذه وتُفسر وفقًا لقوانين جمهورية مصر العربية، وتختص المحاكم
                المصرية بنظر أي نزاع ينشأ عنها.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-xl font-semibold text-[#071B34]">6. التواصل</h2>
              <p>
                لأي استفسارات بشأن هذه الشروط، يمكنك التواصل معنا عبر:{' '}
                <a
                  href={`mailto:${officialEmail}`}
                  className="text-[#1E4E8C] underline underline-offset-4"
                >
                  <bdi dir="ltr">{officialEmail}</bdi>
                </a>
                .
              </p>
            </section>
          </>
        ) : (
          <>
            <section className="space-y-2">
              <h2 className="text-xl font-semibold text-[#071B34]">1. General Information Only</h2>
              <p>
                The content published on the {firmName} website is provided for general
                informational purposes only and does not constitute binding tax, legal, accounting,
                or audit advice. You should not act or refrain from acting based solely on this
                content without obtaining tailored professional advice for your specific
                circumstances.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-xl font-semibold text-[#071B34]">2. Engagement Terms</h2>
              <p>
                Browsing this website or contacting us through its listed channels does not create
                an advisor-client relationship with {firmName}. Any professional engagement, scope
                of work, fee structure, and terms of service take effect only upon execution of a
                signed engagement letter by both parties.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-xl font-semibold text-[#071B34]">3. No Guarantee of Outcomes</h2>
              <p>
                Tax, accounting, and legal matters depend on applicable legislation, regulatory
                interpretation, and the facts of each case. Nothing on this website implies a
                guarantee of tax savings or specific regulatory outcomes.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-xl font-semibold text-[#071B34]">4. Intellectual Property</h2>
              <p>
                All text, branding, and logos displayed on this website belong to {firmName} or are
                used with appropriate authorization and may not be reproduced or redistributed for
                commercial purposes without prior written permission.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-xl font-semibold text-[#071B34]">5. Governing Law</h2>
              <p>
                These Terms of Use are governed by and construed in accordance with the laws of the
                Arab Republic of Egypt, and the competent courts of Egypt shall have jurisdiction
                over any dispute arising in connection with them.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-xl font-semibold text-[#071B34]">6. Contact</h2>
              <p>
                For questions regarding these terms, please contact{' '}
                <a
                  href={`mailto:${officialEmail}`}
                  className="text-[#1E4E8C] underline underline-offset-4"
                >
                  <bdi dir="ltr">{officialEmail}</bdi>
                </a>
                .
              </p>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
