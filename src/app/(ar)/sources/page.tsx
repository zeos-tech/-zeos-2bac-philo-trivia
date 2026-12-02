import type { Metadata } from "next";
import { LegalPage, LegalSection, LegalList } from "@/components/site/LegalPage";
import { buildStaticPageMetadata } from "@/lib/seo";
import { SITE } from "@/lib/site";

const PATH = "/sources/";

export const metadata: Metadata = buildStaticPageMetadata({
  locale: "ar",
  path: PATH,
  title: "المحتوى والمصادر — رحلة الفيلسوف",
  description:
    "من أين جاءت الأسئلة والشروح، وكيف روجعت، وما لا نعيد توزيعه.",
});

export default function SourcesPage() {
  return (
    <LegalPage
      title="المحتوى والمصادر"
      intro="هذه الصفحة توثّق مصدر الأسئلة والشروح، حتى يعرف القارئ بالضبط ما يقرأه ومن كتبه."
      updated="2 دجنبر 2026"
    >
      <LegalSection title="المحاور">
        <p>
          تتبع الأسئلة محاور المقرر المغربي للفلسفة في مستوياته الثلاثة: الجذع
          المشترك، الأولى باك، والثانية باك. استُخدمت الوثائق الرسمية للمقرر
          كمرجع للمحاور والمفاهيم.
        </p>
      </LegalSection>

      <LegalSection title="الأسئلة">
        <p>
          كُتبت الأسئلة وخياراتها والإجابة الصحيحة لهذا المشروع انطلاقاً من محاور
          المقرر، ولا تُنسخ من امتحانات رسمية. كل سؤال مرتبط بمحور ومفهوم داخل
          المقرر.
        </p>
      </LegalSection>

      <LegalSection title="الشروح">
        <p>
          كُتب كل شرح خصيصاً لسؤاله: من نص السؤال وخياراته والإجابة الصحيحة
          والمحور الذي يخدمه، في جملة أو جملتين تبيّن لماذا الإجابة صحيحة. لا
          تُنقل الشروح من كتاب أو موقع، ولا تحتوي اقتباسات مُختلقة.
        </p>
      </LegalSection>

      <LegalSection title="المراجعة والتصحيح">
        <p>
          روجعت شروح الثانية باك في تدقيق ثانٍ موثّق، وصُحّحت الأسئلة والإجابات
          التي ظهر فيها غموض أو خطأ. التقارير متاحة في المستودع تحت{" "}
          <a
            href={`${SITE.github}/tree/main/docs/reviews`}
            className="text-ink underline-offset-4 hover:underline"
          >
            docs/reviews
          </a>
          ، وتذكر كل تعديل وقديم النص وسببه.
        </p>
      </LegalSection>

      <LegalSection title="ما لا نعيد توزيعه">
        <LegalList
          items={[
            "لا ننشر وثائق المقرر أو الكتب المدرسية أو الامتحانات الرسمية.",
            "لا نضمّن نصوصاً من مواقع أخرى؛ الشروح مكتوبة لهذا المشروع.",
            "الصور والخطوط المستخدمة مرخّصة للاستخدام (Amiri وIBM Plex برخصة OFL).",
          ]}
        />
      </LegalSection>

      <LegalSection title="الترخيص والإبلاغ">
        <p>
          الشيفرة والمحتوى برخصة MIT. إن وجدت خطأً في سؤال أو شرح، افتح تذكرة في
          المستودع: {SITE.github} — التصحيح يتم في ملفات البيانات دون تغيير
          الشيفرة.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
