import type { Metadata } from "next";
import { LegalPage, LegalSection, LegalList } from "@/components/site/LegalPage";
import { buildStaticPageMetadata } from "@/lib/seo";
import { SITE } from "@/lib/site";

const PATH = "/terms/";

export const metadata: Metadata = buildStaticPageMetadata({
  locale: "ar",
  path: PATH,
  title: "شروط الاستخدام — رحلة الفيلسوف",
  description:
    "شروط استخدام تطبيق رحلة الفيلسوف: خدمة مجانية تعليمية، وليست بديلاً عن المقرر أو الأستاذ.",
});

export default function TermsPage() {
  return (
    <LegalPage
      title="شروط الاستخدام"
      intro="باستخدامك رحلة الفيلسوف فإنك توافق على هذه الشروط. التطبيق مجاني، ومحتواه تعليمي للمراجعة الذاتية."
      updated="2 دجنبر 2026"
    >
      <LegalSection title="الخدمة">
        <p>
          التطبيق متاح مجاناً ودون حساب، ويعمل في المتصفح أو كتطبيق مثبّت على
          الهاتف. لا نضمن استمرار توفره دون انقطاع، وقد تتغير ميزاته أو تتوقف.
        </p>
      </LegalSection>

      <LegalSection title="طبيعة المحتوى">
        <p>
          الأسئلة والشروح أُعدّت للمراجعة وفق محاور المقرر المغربي للفلسفة. هي
          ليست أسئلة امتحان رسمية، ولا تصدر عن وزارة أو مؤسسة تعليمية، ولا تغني
          عن المقرر أو الأستاذ أو التصحيح الرسمي.
        </p>
      </LegalSection>

      <LegalSection title="الدقة والتصحيح">
        <p>
          يُراجع المحتوى ويُصحّح عند اكتشاف خطأ، لكن الأخطاء تبقى واردة. إن
          وجدت سؤالاً أو شرحاً غير دقيق، أبلغ عنه عبر المستودع ليُصحّح في
          التحديث التالي.
        </p>
      </LegalSection>

      <LegalSection title="الترخيص">
        <p>
          الشيفرة والمحتوى منشوران برخصة MIT. يمكنك النسخ والتعديل وإعادة
          الاستخدام، بما في ذلك الاستخدام التجاري، مع الإبقاء على إشعار الترخيص
          والإشارة إلى المشروع.
        </p>
      </LegalSection>

      <LegalSection title="الاستخدام المقبول">
        <LegalList
          items={[
            "لا تستخدم الموقع بطريقة تعطّل الخدمة أو تضر بمستخدميها.",
            "لا تنسب المحتوى إلى جهة رسمية أو إلى غير مؤلفه.",
            "لا تعِد نشر نسخة معدّلة باسم المشروع دون الإشارة إلى أنه تعديل.",
          ]}
        />
      </LegalSection>

      <LegalSection title="حدود المسؤولية">
        <p>
          يُقدَّم التطبيق «كما هو» دون ضمانات صريحة أو ضمنية. لا نتحمل مسؤولية
          أي نتيجة دراسية أو قرار يُتخذ اعتماداً على المحتوى.
        </p>
      </LegalSection>

      <LegalSection title="التغييرات والتواصل">
        <LegalList
          items={[
            "قد تُحدَّث هذه الشروط، ويُذكر تاريخ آخر تحديث في أعلى الصفحة.",
            `لأي استفسار: ${SITE.github}`,
          ]}
        />
      </LegalSection>
    </LegalPage>
  );
}
