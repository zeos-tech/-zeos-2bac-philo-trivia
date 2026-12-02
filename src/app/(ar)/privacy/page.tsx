import type { Metadata } from "next";
import { LegalPage, LegalSection, LegalList } from "@/components/site/LegalPage";
import { buildStaticPageMetadata } from "@/lib/seo";
import { SITE } from "@/lib/site";

const PATH = "/privacy/";
const TITLE = "سياسة الخصوصية — رحلة الفيلسوف";
const DESCRIPTION =
  "لا حساب ولا خادم ولا ملفات تعريف ارتباط: تقدمك يُحفظ على جهازك فقط.";

export const metadata: Metadata = buildStaticPageMetadata({
  locale: "ar",
  path: PATH,
  title: TITLE,
  description: DESCRIPTION,
});

export default function PrivacyPage() {
  return (
    <LegalPage
      title="سياسة الخصوصية"
      intro="رحلة الفيلسوف أداة مراجعة مجانية. لا نطلب حساباً ولا نجمع بيانات شخصية، وكل ما يخص تقدمك يبقى على جهازك."
      updated="2 دجنبر 2026"
    >
      <LegalSection title="ما لا نجمعه">
        <p>
          لا نجمع الاسم أو البريد الإلكتروني أو رقم الهاتف أو الموقع الجغرافي،
          ولا نطلب تسجيل الدخول، ولا نبيع أي بيانات.
        </p>
      </LegalSection>

      <LegalSection title="ما يُحفظ على جهازك">
        <p>
          تُحفظ النقاط والسلاسل وبنك الأخطاء والاختبار الجاري وتفضيل المظهر في
          مساحة التخزين المحلية للمتصفح (<code>localStorage</code>)، تحت مفاتيح
          تبدأ بـ <code>zeos-</code>. لا تُرسل هذه البيانات إلى أي خادم، وتبقى
          على جهازك.
        </p>
      </LegalSection>

      <LegalSection title="ملفات تعريف الارتباط والتتبع">
        <p>
          لا نستخدم ملفات تعريف الارتباط، ولا أدوات تتبع إعلانية، ولا بصمة
          للمتصفح، ولا نضمّن أي شبكة إعلانات.
        </p>
      </LegalSection>

      <LegalSection title="التحليلات">
        <p>
          قد نستخدم Cloudflare Web Analytics لمعرفة عدد الزيارات العامة. هذه
          الخدمة لا تستعمل ملفات تعريف ارتباط ولا تعرّف الأفراد، ولا تُربط
          ببياناتك المحلية.
        </p>
      </LegalSection>

      <LegalSection title="الروابط الخارجية">
        <p>
          يحتوي الموقع على روابط إلى GitHub. لكل موقع خارجي سياسة خصوصية
          مستقلة، ولا نتحكم فيها.
        </p>
      </LegalSection>

      <LegalSection title="حذف بياناتك">
        <p>
          امسح بيانات الموقع من إعدادات المتصفح (أو استخدم «مسح بيانات
          الموقع»)، فتُحذف النقاط والأخطاء والتفضيلات نهائياً. لا نحتفظ بنسخة.
        </p>
      </LegalSection>

      <LegalSection title="التواصل">
        <LegalList
          items={[
            `المشروع مفتوح المصدر: ${SITE.github}`,
            "لأي سؤال حول الخصوصية، افتح تذكرة في المستودع.",
          ]}
        />
      </LegalSection>
    </LegalPage>
  );
}
