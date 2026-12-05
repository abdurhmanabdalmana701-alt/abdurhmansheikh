// ينسخ خط Tajawal إلى www/fonts ليعمل البرنامج بالخط الصحيح دون إنترنت داخل APK و EXE
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const outDir = path.join(root, 'www', 'fonts');
fs.mkdirSync(outDir, { recursive: true });

let srcDir;
try {
  srcDir = path.join(path.dirname(require.resolve('@fontsource/tajawal/package.json', { paths: [root] })), 'files');
} catch (e) {
  console.warn('[prepare-web] @fontsource/tajawal غير مثبت — سيُستخدم خط النظام عند عدم توفر الإنترنت.');
  process.exit(0);
}

let copied = 0;
for (const w of [400, 500, 700, 800, 900]) {
  const name = `tajawal-arabic-${w}-normal.woff2`;
  const from = path.join(srcDir, name);
  if (fs.existsSync(from)) {
    fs.copyFileSync(from, path.join(outDir, name));
    copied++;
  } else {
    console.warn('[prepare-web] ملف غير موجود:', name);
  }
}
console.log(`[prepare-web] تم نسخ ${copied} ملفات خط إلى www/fonts`);
