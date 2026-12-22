# MediCore

مرجع تمريضي أوفلاين (Web App) — أمراض القلب والأجهزة والمهارات، عربي RTL.

## التشغيل
افتح `index.html`، أو من لينك GitHub Pages:
https://mohsen-rn.github.io/medicore/

بعد أول زيارة بيشتغل أوفلاين (service worker + كاش).

## الهيكل
```
index.html              هيكل الصفحة والتنقل
css/styles.css          التصميم (فاتح/داكن، RTL)
js/app.js               التوجيه، الصفحات، البحث، ترتيب الأعراض، الحفظ
data/data.js            كل المحتوى الطبي والمصادر (عدّل هنا)
sw.js                   الأوفلاين (cache-first)
manifest.webmanifest    تثبيت التطبيق على الشاشة
icon.svg                أيقونة التطبيق
```

## إضافة محتوى
كل المعلومات في `data/data.js`:
- `sources`: المصادر (org / title / year / url).
- `diseases`: كل حالة فيها `symptoms`, `stages`, `progression`, `protocol`, `redFlags`, `compare`.
- `skills`: خطوات كل مهارة.
- كل معلومة ليها `src` بمفتاح من `sources`، أو `null` لو مهارة عملية بدون مرجع خارجي.

## ملاحظات
- المحتوى تعليمي للتمريض، مش بديل عن البروتوكول المعتمد أو رأي الطبيب.
- صفحة "الأعراض" بترتب الاحتمالات تعليميًا فقط — مش تشخيص.
- مسارات الملفات كلها relative عشان تشتغل على GitHub Pages.
