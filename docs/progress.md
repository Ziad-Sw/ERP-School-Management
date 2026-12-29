# Progress — School-Management

ملف تتبّع تقدّم التنفيذ الفعلي، مربوط بترتيب الـ Milestones في `workflow.md` § 6. يتحدّث بعد نهاية كل شاشة أو جزء منطقي (مش الموديول كله دفعة واحدة) — **مفيش حاجة تتسجل هنا إلا لما تتنفذ فعليًا في الكود**.

**ملاحظة (16/9/2026):** كل كود الموديولات اللي كان مكتوب اتمسح بالكامل، بنبدأ التنفيذ من الصفر بمواصفات فيجما الدقيقة اللي استخرجناها في `design-system.md`. الملف ده اتصفّر تبعًا لكده.

---

## الحالة العامة

| الموديول | الشاشات | الحالة |
|---|---|---|
| 1. تسجيل الدخول | 8 | ⏳ لسه ماتبداش |
| 2. وحدة التحكم (Dashboard) | 5 | ⏳ لسه ماتبداش |
| 3. الطلاب | 8 | ⏳ لسه ماتبداش |
| 4. المدرسين | 6 | ⏳ لسه ماتبداش |
| 5. الموظفين والصلاحيات | 7 | ⏳ لسه ماتبداش |
| 6. الجدول الدراسي | 1 | ⏳ لسه ماتبداش |
| 7. الامتحانات والمراجعات | 1 | ⏳ لسه ماتبداش (بتشارك `ScheduleGrid` مع #6) |
| 8. الإعدادات | 1 | ⏳ لسه ماتبداش |

**إجمالي الشاشات المكتملة:** 0 / 37

---

## Setup Milestone Status

| الخطوة | المهمة | الحالة | التاريخ |
|---|---|---|---|
| 1 | تصليح التوثيق (5 ملفات) | ✅ | 2026-09-18 |
| 2 | إصلاح i18n + Rename CSS Variables | ✅ | 2026-09-18 |
| 3 | Fix ESLint + Proxy Migration + Skeleton + Core Files | ✅ | 2026-09-18 |
| 3.5 | إنشاء فولدرات الموديولات (8 modules × 4 subfolders) | ✅ | 2026-09-18 |
| 4 | Layouts + Providers + Fonts | ✅ | 2026-09-18 |
| 5 | Verification (build + lint + tsc + dev) | ✅ | 2026-09-18 |

---

## Shared UI Primitives

| المكوّن | المسار | الحالة | التاريخ |
|---|---|---|---|
| Input | components/ui/Input.tsx | ✅ | 2026-09-18 |
| Button | components/ui/Button.tsx | ✅ | 2026-09-18 |
| Button (icon sizing fix) | components/ui/Button.tsx (ICON_WRAPPER_SIZES) | ✅ | 2026-09-18 |
| Button (revert test edit) | components/ui/Button.tsx (VARIANT_CLASSES restored) | ✅ | 2026-09-18 |
| cn helper | lib/utils.ts (`cn` via tailwind-merge — no helper existed; Button/Input use template literals) | ✅ | 2026-09-19 |
| Card (base) | components/ui/Card.tsx | ✅ | 2026-09-19 |
| StatCard (category filter card) | components/ui/StatCard.tsx | ✅ | 2026-09-19 |
| cn (clsx + tailwind-merge) | lib/utils.ts + `clsx` dependency | ✅ | 2026-09-19 |
| Button/Input → cn() refactor | components/ui/Button.tsx, components/ui/Input.tsx (visual output unchanged) | ✅ | 2026-09-19 |

---

*هيتحدث الملف ده بعد كل شاشة/جزء منطقي يخلص فعليًا في الكود — مش قبل كده.*
