# موقع د. غانم السالم (dralsalemkw.com)

موقع ثابت (HTML/CSS/JS) يقرأ المحتوى المعدَّل من Supabase، مع لوحة تحكم في `/admin.html`.

## الملفات
- `index.html`, `styles.css`, `site.js`: الموقع العام. النصوص المكتوبة في index.html هي المحتوى الافتراضي.
- `admin.html`: لوحة التحكم (تسجيل دخول Supabase، تعديل النصوص والتواصل والصورة).
- `fields.js`: حقول التواصل المشتركة بين الموقع واللوحة.
- `config.js`: رابط مشروع Supabase ومفتاح anon.
- `schema.sql`: جدول المحتوى، جدول المشرفين، الصلاحيات، ومخزن الصور.

## الإعداد
1. أنشئ مشروع Supabase وشغّل `schema.sql` في SQL Editor.
2. Authentication > Providers: عطّل التسجيل العام (Allow new users to sign up = off).
3. Authentication > Users: أضف مستخدماً ببريد وكلمة مرور للمشرف، ثم:
   `insert into site_admins (user_id) values ('<user id>');`
4. ضع Project URL و anon key في `config.js`.
5. ارفع المجلد على الاستضافة واربط الدومين dralsalemkw.com.
6. أضف رابط الموقع في Authentication > URL Configuration > Site URL.
