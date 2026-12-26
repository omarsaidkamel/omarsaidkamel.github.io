# إضافة تطبيق جديد للبرتفوليو بنفسك

الطريقة دي تضيف التطبيق وصوره في النسختين العربية والإنجليزية، وتجهز ملفات GitHub Pages للنشر. محتاج Node.js 22 أو أحدث وGit. مفيش حزم لازم تثبتها.

## أول مرة فقط

انسخ مستودع الموقع على جهازك:

```sh
cd ~/Desktop
git clone https://github.com/omarsaidkamel/omarsaidkamel.github.io.git
cd omarsaidkamel.github.io
```

لازم تكون عامل تسجيل دخول إلى GitHub على جهازك بصلاحية دفع التعديلات إلى المستودع.

## مع كل تطبيق جديد

1. اعمل مجلد للتطبيق، وضع فيه صورتين أو ثلاثًا من شاشاته باسم `screen-1.png` و`screen-2.png` و`screen-3.png` حسب الحاجة. الصور المدعومة PNG وJPG، والحد الأقصى 5MB لكل صورة:

```sh
mkdir -p ~/Desktop/new-app
cp docs/new-app.template.json ~/Desktop/new-app/app.json
```

2. افتح `~/Desktop/new-app/app.json` وغيّر كل النصوص التجريبية إلى بيانات التطبيق الحقيقية بالعربي والإنجليزي. `id` اسم إنجليزي صغير للرابط مثل `my-prayer-app`، ولازم يكون جديدًا. اكتب دورك الفعلي وثلاث مميزات مؤكدة. لو صورك JPG غيّر امتداد المسار داخل الملف من PNG إلى JPG.
3. اختَر `status`: `published` لو التطبيق على Google Play وحط رابط المتجر؛ `open-source` لو له رابط GitHub؛ `client` لو مشروع عميل بدون رابط عام؛ أو `preview` لو مشروع شخصي غير منشور. اختَر `mediaLayout`: `mobile` للصور الطولية أو `desktop` للصور العرضية. حدد التصنيفات من `flutter`, `android`, `backend`, `client`.
4. راجع الصور: اخفِ أسماء العملاء والحسابات وأرقام الهواتف والبيانات الحقيقية. بعدها غيّر `privacyChecked` إلى `true`.
5. من مجلد المستودع شغّل:

```sh
git pull --ff-only origin main
npm run add-app -- ~/Desktop/new-app/app.json
npm run preview
```

افتح `http://localhost:4173/projects/my-new-app/` ثم `http://localhost:4173/ar/projects/my-new-app/` بعد استبدال `my-new-app` بـ`id` الذي اخترته. راجع النص والصور على الكمبيوتر والموبايل. أوقف المعاينة بـ`Ctrl+C`.

6. إذا النتيجة صحيحة، انشرها:

```sh
git status --short
git add -A
git commit -m "Add new app to portfolio"
git push origin main
```

بعد اكتمال GitHub Pages ستظهر الصفحتان على `https://omarsaidkamel.github.io/projects/my-new-app/` و`https://omarsaidkamel.github.io/ar/projects/my-new-app/`.

**مهم:** الصور والملفات المضافة إلى المستودع العام تصبح عامة. راجعها قبل أمر `git push`. الأداة لا تحدّث ملفات CV تلقائيًا.
