import { useEffect } from "react";
import { FONT_CSS } from "./kit";
import { WM } from "./wm";
const C = {"on": "#0b1d2a", "name": "ختم", "repo": "khatm-ly", "acc": "#5aa9d6", "ink": "#0b1d2a", "mut": "#3d5668", "what": "ختم نموذج أولي لتوقيع الشهادات والوثائق رقمياً بمفتاح الجهة المُصدِرة، والتحقق منها بمسح رمز QR داخل المتصفح بأربع نتائج: موثّقة، تم التلاعب، ملغاة، جهة غير معروفة.", "stores": ["مفتاح التوقيع الخاص بالجهة المُصدِرة، ويُنشأ داخل المتصفح ولا يغادر جهازك.", "سجل الوثائق التي أصدرتها وفحصتها وإحصاءات بسيطة على هذا الجهاز.", "تفضيلاتك: الوضع الداكن ولون التمييز."], "linkdata": "بيانات الوثيقة (الاسم والعنوان والتاريخ والرقم) والتوقيع تُحمل داخل الرابط ورمز QR نفسه. من يملك الرابط يرى هذه البيانات. يحمّل التطبيق ملفَّين ثابتَين من الموقع نفسه (قائمة الجهات وقائمة الإلغاء) ولا يرسل إليهما أي بيانات عنك أو عن الوثيقة.", "own": "أنت المسؤول عن صحة الوثائق التي توقّعها وعن حفظ مفتاحك، وإن ضاع المفتاح فلا نستطيع استرجاعه.", "notfor": ["قائمة الجهات المعتمدة فارغة حالياً ولا تديرها أي سلطة رسمية، فستظهر معظم الوثائق «جهة غير معروفة» حتى تُسجَّل الجهة.", "لا يمثل التوقيع توقيعاً إلكترونياً معتمداً قانونياً، ولم تتم مراجعته قانونياً.", "التحقق يثبت أن النص لم يتغير وأنه وُقّع بمفتاح محدد، ولا يثبت أن الجهة المُصدِرة هي من تدّعي."]};
export const LEGAL = ["about", "privacy", "terms"];
export const isLegal = (h: string) => LEGAL.includes(h);
const T: Record<string, string> = { about: "عن المشروع", privacy: "الخصوصية", terms: "الشروط" };
const CSS = `
.LG{background:#fff;color:${C.ink};min-height:100vh;font-family:"Plex","Segoe UI",Tahoma,sans-serif;line-height:2}
.LG a{color:inherit}
.LG .w{max-width:760px;margin:0 auto;padding:22px 20px 60px}
.LG header{display:flex;align-items:center;justify-content:space-between;gap:12px;padding-bottom:14px;border-bottom:1.5px solid ${C.ink}}
.LG header a{text-decoration:none;font-weight:700;display:inline-flex;align-items:center;gap:10px}
.LG nav{display:flex;gap:8px;flex-wrap:wrap;margin:18px 0 6px}
.LG nav a{padding:6px 16px;border-radius:99px;border:1.5px solid ${C.acc};text-decoration:none;font-size:14px;font-weight:600}
.LG nav a[aria-current=page]{background:${C.acc};color:${C.on}}
.LG h1{font-size:30px;line-height:1.5;margin:22px 0 4px}
.LG h2{font-size:18px;margin:28px 0 4px;padding-inline-start:12px;border-inline-start:5px solid ${C.acc}}
.LG p,.LG li{font-size:16px;color:${C.mut};margin:6px 0}
.LG ul{padding-inline-start:22px;margin:6px 0}
.LG .box{border:1.5px solid ${C.acc};border-radius:16px;padding:6px 18px;margin-top:14px}
.LG footer{margin-top:40px;border-top:1px solid #ddd;padding-top:14px;font-size:13px;color:${C.mut}}
.LG a:focus-visible{outline:3px solid ${C.ink};outline-offset:3px}
@media print{.LG nav{display:none}}
`;
const REPO = "https://github.com/liky4887-stack/" + C.repo;
export default function Legal({ page }: { page: string }) {
  useEffect(() => { document.documentElement.style.background = "#ffffff"; document.title = T[page] + " | " + C.name; window.scrollTo(0, 0); }, [page]);
  const L = (t: string) => <li key={t}>{t}</li>;
  return (
    <div dir="rtl" lang="ar" className="LG"><style>{FONT_CSS}{CSS}</style>
      <div className="w">
        <header><a href="#app" aria-label={"العودة إلى " + C.name}><WM size={30} />العودة إلى التطبيق</a><a href="#">الصفحة الرئيسية</a></header>
        <nav aria-label="صفحات المعلومات">{LEGAL.map((k) => <a key={k} href={"#" + k} aria-current={k === page ? "page" : undefined}>{T[k]}</a>)}</nav>
        <main id="legal-main">
          {page === "about" ? <>
            <h1>عن {C.name}</h1>
            <p>{C.what}</p>
            <h2>حالة المشروع</h2>
            <div className="box"><ul>
              {["نموذج أولي (MVP) لا يستخدمه أحد بعد، ولم يُختبر مع مستخدمين فعليين.", "غير مسجّل قانونياً كشركة أو جهة، ولم تتم مراجعته قانونياً.", "يعمل بالكامل داخل متصفحك دون خادم ودون حسابات ودون قاعدة بيانات مركزية.", "مفتوح المصدر على GitHub."].map(L)}
            </ul></div>
            <h2>إمكانية الوصول</h2>
            <p>نهدف إلى معيار WCAG 2.2 مستوى AA، لكننا لا ندّعي المطابقة له. ما قسناه فعلاً: فحص آلي لتباين الألوان في الشاشات الرئيسية على عرض 390 و1280 بكسل، واختبار فتح الصفحات في متصفح Chrome دون أخطاء في وحدة التحكم. ما نوفره: واجهة عربية من اليمين إلى اليسار، وحلقة تركيز ظاهرة للوحة المفاتيح، وإيقاف الحركة لمن يفضّل ذلك في إعدادات جهازه. ما لم نفحصه: قارئات الشاشة (VoiceOver وTalkBack وNVDA)، وصفحات الشروط والخصوصية من حيث التباين، وأي مراجعة من مختص. إن واجهتك عقبة أبلغنا من صفحة المشروع.</p>
            <h2>الاتصال والإبلاغ عن مشكلة</h2>
            <p>لا نملك بريداً أو هاتفاً للدعم. لإبلاغنا عن خطأ أو اقتراح افتح بلاغاً في صفحة المشروع: <a href={REPO} target="_blank" rel="noopener noreferrer" dir="ltr">{REPO}</a></p>
            <h2>الخطوط والمكتبات</h2>
            <p>الخطوط: Readex Pro وعارف رقعة (OFL). المكتبات: qrcode-generator (MIT)، jsQR (Apache-2.0)، motion (MIT). كلها محمّلة مع الموقع ولا يُطلب شيء من خارجه أثناء الاستخدام.</p>
          </> : null}
          {page === "privacy" ? <>
            <h1>سياسة الخصوصية</h1>
            <p>هذا ملخص بسيط لما يفعله {C.name} وما لا يفعله. آخر تحديث: 8 ديسمبر 2026.</p>
            <h2>لا خادم ولا حسابات</h2>
            <p>لا ننشئ حساباً لك، ولا نجمع بياناتك، ولا نستخدم ملفات تعريف ارتباط ولا أدوات تحليل أو إعلانات. لا يرسل التطبيق بياناتك إلى أي جهة أثناء الاستخدام.</p>
            <h2>ما يُحفظ على جهازك</h2>
            <ul>{C.stores.map(L)}</ul>
            <p>يُحفظ هذا في التخزين المحلي لمتصفحك فقط. لحذفه امسح بيانات الموقع من إعدادات المتصفح أو احذف التطبيق المثبّت.</p>
            <h2>ما يحمله الرابط</h2>
            <p>{C.linkdata}</p>
            <h2>الاستضافة وروابط الطرف الثالث</h2>
            <p>الموقع مستضاف على GitHub Pages، وقد تسجّل GitHub زيارات الصفحة حسب سياستها، ولا نصل نحن إلى هذه السجلات. زر «إرسال عبر واتساب» يفتح واتساب برابطك فقط عند ضغطك عليه، وتنطبق عليه سياسة واتساب.</p>
            <h2>التواصل</h2>
            <p>لأسئلة الخصوصية افتح بلاغاً في <a href={REPO} target="_blank" rel="noopener noreferrer" dir="ltr">{REPO}</a>.</p>
          </> : null}
          {page === "terms" ? <>
            <h1>شروط الاستخدام</h1>
            <p>باستخدامك {C.name} فإنك توافق على هذه الشروط البسيطة. آخر تحديث: 8 ديسمبر 2026.</p>
            <h2>نموذج أولي كما هو</h2>
            <p>{C.name} نموذج أولي يُقدَّم كما هو، دون أي ضمان بالدقة أو التوفر أو الملاءمة لغرض معين. قد يتغير أو يتوقف في أي وقت.</p>
            <h2>مسؤوليتك</h2>
            <p>{C.own}</p>
            <h2>ما لا يقدّمه</h2>
            <div className="box"><ul>{C.notfor.map(L)}</ul></div>
            <h2>حدود المسؤولية</h2>
            <p>بالقدر الذي يسمح به القانون، لا يتحمل صاحب المشروع مسؤولية أي خسارة تنتج عن استخدام النموذج أو الاعتماد عليه. هذه الصفحة ليست استشارة قانونية ولم تُراجع من محامٍ.</p>
            <h2>الإبلاغ</h2>
            <p>لأي ملاحظة أو مشكلة افتح بلاغاً في <a href={REPO} target="_blank" rel="noopener noreferrer" dir="ltr">{REPO}</a>.</p>
          </> : null}
        </main>
        <footer>{C.name} نموذج أولي مفتوح المصدر. لا يتم حفظ أي بيانات خارج جهازك.</footer>
      </div>
    </div>
  );
}
