# Agent Guidelines — School-Management

ملف تعليمات موجّه لأي Agent (Cursor / opencode / Claude Code) بيشتغل على المشروع ده. الهدف: أي حد (أو أي أداة AI) يفتح الملف ده يعرف يشتغل بنفس المعايير بالظبط من غير لبس، ومن غير ما يحتاج يسأل أسئلة أساسية عن هيكل المشروع.

**لو انت Agent بتنفذ مهمة على المشروع ده، اقرأ الملف ده الأول قبل أي تعديل.**

---

## 1. نظرة سريعة على المشروع

ERP School Management System — مشروع بورتفوليو Frontend-only (بدون Backend حقيقي، MSW شغالة في Production كمان). 8 موديولات، 37 شاشة. التفاصيل الكاملة في باقي ملفات `/docs`:
- `prd.md` — المتطلبات والـ Flow الكامل لكل فيتشر
- `design-system.md` — كل التوكنز والكومبوننتات المستخرجة من فيجما
- `workflow.md` — القرارات التقنية وترتيب التنفيذ
- `tech-instructions.md` — معايير الكود والمعمارية

---

## 2. هيكل المشروع الفعلي (Folder Structure)

```
ERP-School-Management/
├── app/                        ← Next.js App Router (الصفحات الفعلية)
│   └── [locale]/               ← next-intl routing (الصفحات فقط، بتستورد من /features)
├── components/                 ← عام/مشترك بين أكتر من موديول بس — مفيش /[module] هنا خالص
│   ├── ui/                     ← Button-ERP, Input, Card, إلخ (من design-system.md)
│   └── shared/                 ← Sidebar, Header, ScheduleGrid (مشترك بين موديولين، زي الجدول والامتحانات)
├── docs/                       ← كل ملفات التوثيق (بما فيها الملف ده)
├── features/                   ← كل موديول مستقل بكل حاجاته
│   ├── login/
│   │   ├── components/         ← كومبوننتات خاصة بـ Login بس
│   │   ├── hooks/              ← UI hooks خاصة بـ Login
│   │   ├── api/                ← دوال API الخاصة بـ Login
│   │   ├── pages/              ← الصفحات الفعلية اللي app/ بتستوردها
│   │   └── types.ts            ← Types خاصة بـ Login
│   ├── dashboard/
│   ├── students/
│   ├── teachers/
│   ├── employees/
│   ├── schedule/
│   ├── exams/
│   └── settings/
├── hooks/                      ← Hooks عامة جداً بس (زي useDebounce)
├── lib/api/client.ts           ← الـ fetch wrapper الأساسي بس
├── messages/                   ← ar.json / en.json (next-intl)
├── mocks/                      ← MSW handlers
├── public/
├── store/                      ← Zustand stores (authStore, draftStore)
├── AGENTS.md
├── proxy.ts
├── next.config.ts
└── ...
```

**ملاحظة:** كل موديول جوه `/features/[module-name]/` بيجمع الـ components والـ logic الخاصة بيه بس — مفيش مشاركة كود بين الموديولات إلا عن طريق `/components`, `/hooks` (generic hooks only), `/lib/api/client.ts` العامة. الـ Types والـ API والـ Data Hooks كلهم جوه الفيتشر نفسه.

**قاعدة الفصل للكومبوننتات (3 مستويات):**
1. كومبوننت مستخدم في موديول واحد بس → `features/[module]/components/`
2. كومبوننت مستخدم في موديولين أو أكتر (زي `ScheduleGrid` بين schedule + exams) → `components/shared/`
3. كومبوننت جزء من الـ Design System وبيتكرر في كل حاجة (زي Button, Input, Card) → `components/ui/`

---

## 3. الـ Skills المتاحة — إزاي تُستخدم

الـ Skills دي متسطبة على الجهاز (opencode + Cursor) وبتتفعّل تلقائيًا حسب المهمة، لكن لازم تتطلب صراحةً في نهاية أي Prompt تنفيذ:

| Skill | الاستخدام |
|---|---|
| `clean-code-guard` | مراجعة جودة الكود بعد أي تعديل — تُشغّل **دايمًا** بعد أي تعديل/إضافة كود |
| `test-guard` | التأكد من التغطية الاختبارية المناسبة — تُشغّل **دايمًا** مع `clean-code-guard` |
| `code-security` | فحص أمان الكود (ثغرات، معالجة مدخلات، إلخ) — تُشغّل بعد أي كود بيتعامل مع بيانات مستخدم أو Auth |
| `llm-security` | فحص أي كود/Prompt بيتفاعل مع AI (لو موجود مستقبلًا) |
| `semgrep` | فحص أمان استاتيكي شامل (SAST) — تُشغّل مع `code-security` |

**الصيغة القياسية اللي تتحط في آخر أي Prompt تنفيذ:**
```
Run the "clean-code-guard" and "test-guard" skills after making these changes.
Also run the "code-security", "llm-security", and "semgrep" skills for a security review.
After finishing, update /docs/progress.md with what was done in this task.
```

هي نفس القاعدة الموثقة في `tech-instructions.md` § 7 — الملف ده بس بيجمعها في مكان مركزي مع باقي التعليمات.

---

## 4. الفيتشرز الفعلية (مطابقة لـ `/features`)

| الفولدر | الموديول (من `prd.md`) | الحالة |
|---|---|---|
| `login` | تسجيل الدخول (8 شاشات) | ⏳ لسه ماتبداش — الكود القديم اتمسح، هيتنفذ من الصفر بمواصفات فيجما الدقيقة (`design-system.md` § 5.4 + تفاصيل الشاشات الكاملة اللي استخرجناها). **⚠️ الدخول برقم الهاتف بس — مفيش أي مفهوم "ID" في تسجيل الدخول خالص، حتى لو فيجما لسه فيه نص قديم بيقول "ID".** |
| `dashboard` | وحدة التحكم (5 شاشات) | 🔜 الجاي في الترتيب |
| `students` | الطلاب (8 شاشات) | ⏳ |
| `teachers` | المدرسين (6 شاشات) | ⏳ |
| `employees` | الموظفين والصلاحيات (7 شاشات) | ⏳ |
| `schedule` | الجدول الدراسي (1 شاشة، `ScheduleGrid` مشترك) | ⏳ |
| `exams` | الامتحانات والمراجعات (1 شاشة، بتشارك `ScheduleGrid` مع `schedule`) | ⏳ |
| `settings` | الإعدادات — تاب الملف الشخصي بس (1 شاشة) | ⏳ |

---

## 5. قواعد ثابتة (ملخّص من باقي الملفات — التفاصيل الكاملة في مصدرها)

- كل قيمة لونية/Spacing لازم تيجي من `design-system.md` فقط — ممنوع Hardcoded
- كل نص لازم يمر من `messages/ar.json` أو `messages/en.json` — ممنوع نص Hardcoded
- الكومبوننتات ممنوع تستدعي `fetch` مباشرة أو تستورد من `mocks/` — لازم تمر بالـ Hook بس (`hooks/use[Module].ts`)
- الفورمات الطويلة (زي فورم الطالب/المدرس/الموظف/Onboarding) = صفحة واحدة بـ Scroll عمودي، مش Multi-step
- Conventional Commits: `feat(students): ...`, `fix(auth): ...`
- خط IBM Plex Sans للأرقام والنصوص الإنجليزية حصريًا، Tajawal لكل حاجة تانية (مفيش Poppins في المشروع — قرار نهائي، انظر `design-system.md` § 2)

---

*هيتحدث الملف ده كل ما يتضاف موديول جديد أو يتغيّر قرار معماري مؤثر.*
