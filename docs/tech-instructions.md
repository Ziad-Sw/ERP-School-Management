# Tech Instructions — School-Management

مرجع تقني موحّد لكل القرارات المعمارية والمعايير البرمجية في المشروع. الهدف: أي حد يفتح الملف ده يعرف يشتغل بنفس الطريقة بالظبط من غير لبس.

---

## 1. Tech Stack النهائي

| الطبقة | التقنية | ملاحظات |
|---|---|---|
| Framework | Next.js 16 (App Router) | بدون `src/` directory |
| Language | TypeScript (Strict mode) | |
| Styling | Tailwind CSS v4 | القيم من `design-system.md` فقط، ممنوع Hardcoded colors |
| Data Fetching | TanStack Query (React Query) | |
| Global State | Zustand + `persist` middleware | للـ Auth session والـ Draft forms |
| Forms | React Hook Form + Zod | |
| Mock API | MSW | شغالة في Development **و Production** (قرار متعمد، انظر `workflow.md` §3.1) |
| i18n | next-intl | عربي (افتراضي) + إنجليزي، RTL/LTR كامل |
| Charts | Recharts | |
| Animation | Framer Motion | |

---

## 2. بنية الفولدرات — ⚠️ **مُصححة نهائيًا (كانت متعارضة مع `agent-guidelines.md`)**

**القرار المحسوم: Feature-based Architecture عبر `/features/[module]/`** — ده الهيكل الحقيقي المطبّق فعليًا في المشروع (اتأكد من الـ Explorer نفسه)، مش `/components/[module]/` زي ما كان موثق هنا قديمًا. أي كومبوننت خاص بموديول معيّن **لازم يروح جوه `/features/[module]/components/`**، مش جوه `/components/`.

```
/app
  /[locale]                    ← next-intl routing (الصفحات فقط، بتستورد من /features)
    /(auth)/login/page.tsx
    /(dashboard)/dashboard/page.tsx
    /(dashboard)/students/page.tsx
    /(dashboard)/students/[id]/page.tsx
    ...
/features                      ← كل موديول مستقل بكل حاجاته
  /login
    /components
    /hooks
    /api
    types.ts
  /dashboard
  /students
  /teachers
  /employees
  /schedule
  /exams
  /settings
/components                    ← عام/مشترك بين أكتر من موديول بس — مفيش /[module] هنا خالص
  /ui                          ← Button-ERP, Input, Card, إلخ (من design-system.md)
  /shared                      ← Sidebar, Header, ScheduleGrid (مشترك بين موديولين، زي الجدول والامتحانات)
/lib
  /api
    client.ts                  ← الـ fetch wrapper الأساسي بس (مفيش /modules هنا — كل موديول بيستخدم client.ts من جوه features/[module]/api الخاص بيه)
  utils.ts                   ← cn() helper (clsx + tailwind-merge) — لدمج الـ classNames بشكل موحّد
/mocks
  handlers.ts
  browser.ts
  server.ts                    ← لتشغيل MSW في Production (Node environment)
/hooks                          ← Hooks عامة جدًا بس (مش خاصة بأي موديول، زي useDebounce)
/store
  authStore.ts                 ← Zustand + persist
  draftStore.ts                ← Zustand + persist (Draft forms)
/messages
  ar.json
  en.json
/docs
  prd.md
  design-system.md
  workflow.md
  tech-instructions.md
  agent-guidelines.md
  progress.md
```

**قاعدة الفصل:** لو الكومبوننت/الـ Hook/الـ Type/دالة الـ API خاصة بموديول واحد بس → جوه `/features/[module]/`. لو مستخدمة في أكتر من موديول (زي `ScheduleGrid` بين الجدول والامتحانات، أو `Button-ERP`/`Input` في كل مكان، أو `client.ts` نفسه) → جوه `/components/ui`, `/components/shared`, `/hooks`, أو `/lib/api/client.ts` العامة.

---

## 3. معمارية طبقة الـ API

كل Feature بيتبع نفس الـ Pattern **جوه فولدره بالكامل** (مش موزّع على فولدرات عامة):
1. `features/[module]/types.ts` — الـ Interface (العقد المتوقع من الـ Backend)
2. `mocks/handlers.ts` — MSW handler بنفس شكل الـ Type بالظبط (**ده المكان المشترك الوحيد** — لأن MSW بتشتغل بشكل مركزي لكل الموديولات مع بعض)
3. `features/[module]/api/index.ts` — دوال الطلب (`fetch` wrapper حول `lib/api/client.ts`)
4. `features/[module]/hooks/use[Module].ts` — React Query hook (`useQuery`/`useMutation`) بيستخدم دالة الـ API

**قاعدة صارمة:** الكومبوننتات ممنوع تستدعي `fetch` مباشرة أو تستورد من `mocks/` — لازم تمر بالـ Hook بس.

---

## 4. معايير الكود (Code Standards)

- **ESLint + Prettier**: إعدادات Next.js الافتراضية + قواعد إضافية لـ TypeScript strict
- **Conventional Commits**: `feat(students): ...`, `fix(auth): ...`, `chore: ...`
- **Husky + lint-staged**: فحص تلقائي قبل كل Commit (يُضاف عند بداية التنفيذ الفعلي)
- **GitHub Actions CI**: فحص Build + Lint على كل Push (يُضاف بعد أول موديول شغال)
- **Branch Protection**: `main` محمي، الشغل عبر `feature/*` branches فقط
- **`.nvmrc`**: تثبيت نسخة Node.js موحدة
- **`.env.example`**: قالب لأي متغيرات بيئة مستقبلية (حتى لو فاضي دلوقتي)

---

## 5. قواعد التسمية (Naming Conventions)

| النوع | الأسلوب | مثال |
|---|---|---|
| Components | PascalCase | `StudentCard.tsx` |
| Hooks | camelCase + `use` prefix | `useStudents.ts` |
| Types/Interfaces | PascalCase | `Student`, `LoginRequest` |
| API functions | camelCase + فعل | `getStudents()`, `createStudent()` |
| ملفات الـ Store | camelCase + `Store` suffix | `authStore.ts` |

---

## 6. قاعدة التوكنز والألوان
كل قيمة لونية أو Spacing في `tailwind.config.ts` لازم تيجي من `design-system.md` فقط. أي طلب تنفيذ لشاشة جديدة بيتضمن قسم الألوان المرتبط من design-system.md كـ Context.

---

## 7. قاعدة إنهاء أي مهمة تنفيذ
**النص الكامل والمصدر الوحيد لقاعدة تشغيل الـ Skills موجود في `agent-guidelines.md` § 3 — راجعه من هناك.** (اتشال التكرار من هنا عشان الاتنين يفضلوا متزامنين دايمًا — تحديث واحد بس في مكان واحد).

---

## 8. قاعدة شاشات الفورمات الطويلة (Long Form Pages)

أي شاشة فيها فورم طويل مقسّم لأكتر من قسم/كارد (زي "اضافة بيانات المدرسة" في تسجيل الدخول، فورم إضافة/تعديل الطالب، فورم إضافة/تعديل المدرس، فورم إضافة/تعديل الموظف) **بتتعمل كصفحة واحدة طويلة بـ Scroll عمودي** — كل الأقسام ظاهرة في نفس الصفحة تحت بعض، **مش Multi-step Wizard ومش Modal منفصل لكل قسم**. المستخدم بينزل بالـ Scroll ويملى كل قسم في مكانه، وأزرار الحفظ/الإلغاء بتكون لكل قسم فرعي (زي ما موثق في تفاصيل شاشة #8 بالـ prd) أو زرار عام في آخر الصفحة حسب الشاشة.

**الشاشات اللي بتتبع النمط ده صراحةً:**
- اضافة بيانات المدرسة (Onboarding)
- إضافة/تعديل الطالب (3 أقسام)
- إضافة/تعديل المدرس (3 أقسام)
- إضافة/تعديل الموظف (3 أقسام)

---

## 9. i18n — قواعد التنفيذ
- كل نص في الواجهة لازم يمر من `messages/ar.json` أو `messages/en.json` — ممنوع نص Hardcoded داخل الكومبوننت
- الاتجاه (RTL/LTR) بيتغيّر تلقائيًا مع اللغة عبر `dir` attribute في الـ `<html>`
- الأرقام والنصوص الإنجليزية دايمًا بخط **IBM Plex Sans** بغض النظر عن اللغة (قرار نهائي — انظر `design-system.md` § 2، مفيش Poppins في المشروع)

---

*كل ملفات التوثيق الأساسية مكتملة — تتبّع التنفيذ الفعلي في `progress.md`.*
