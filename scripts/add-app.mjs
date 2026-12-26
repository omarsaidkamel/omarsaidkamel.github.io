#!/usr/bin/env node
import { readFile, writeFile, copyFile, cp, rm, stat } from 'node:fs/promises';
import { resolve, dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { projects } from '../src/content.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const manifestPath = process.argv[2] && resolve(process.argv[2]);
if (!manifestPath || process.argv.length !== 3) {
  console.error('الاستخدام: npm run add-app -- /path/to/app.json');
  process.exit(1);
}

function required(value, name) {
  if (typeof value !== 'string' || !value.trim()) throw new Error(`املأ ${name}.`);
  return value.trim();
}
function localized(value, locale) {
  if (!value || typeof value !== 'object') throw new Error(`أضف بيانات ${locale}.`);
  const result = {};
  for (const key of ['title', 'subtitle', 'description', 'role', 'mediaNote']) result[key] = required(value[key], `${locale}.${key}`);
  if (!Array.isArray(value.highlights) || value.highlights.length !== 3) throw new Error(`${locale}.highlights تحتاج 3 نقاط.`);
  result.highlights = value.highlights.map((item, index) => required(item, `${locale}.highlights[${index}]`));
  return result;
}
function dimensions(buffer, ext) {
  if (ext === '.png') {
    if (buffer.length < 24 || buffer.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a') throw new Error('ملف PNG غير صالح.');
    return [buffer.readUInt32BE(16), buffer.readUInt32BE(20)];
  }
  if (buffer.length < 4 || buffer.readUInt16BE(0) !== 0xffd8) throw new Error('ملف JPEG غير صالح.');
  let offset = 2;
  while (offset + 4 <= buffer.length) {
    if (buffer[offset] !== 0xff) break;
    while (buffer[offset] === 0xff) offset++;
    const marker = buffer[offset++];
    if (marker === 0xd9 || marker === 0xda) break;
    if (marker === 0x01 || marker >= 0xd0 && marker <= 0xd7) continue;
    const length = buffer.readUInt16BE(offset);
    if (length < 2 || offset + length > buffer.length) break;
    if ([0xc0,0xc1,0xc2,0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf].includes(marker)) {
      if (length < 7) break;
      return [buffer.readUInt16BE(offset + 5), buffer.readUInt16BE(offset + 3)];
    }
    offset += length;
  }
  throw new Error('تعذرت قراءة أبعاد صورة JPEG.');
}
function run(command, args) {
  const result = spawnSync(command, args, { cwd: root, stdio: 'inherit' });
  if (result.status !== 0) throw new Error(`فشل الأمر: ${command} ${args.join(' ')}`);
}

let addedFiles = [];
let originalContent;
let contentChanged = false;
let validated = false;
try {
  const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
  const id = required(manifest.id, 'id');
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) throw new Error('id لازم يكون بحروف إنجليزية صغيرة وأرقام وشرطات فقط.');
  if (projects.some(project => project.id === id)) throw new Error(`المشروع ${id} موجود بالفعل.`);
  if (manifest.privacyChecked !== true) throw new Error('راجع الصور والبيانات الحساسة، ثم اضبط privacyChecked على true.');
  const status = required(manifest.status, 'status');
  const labels = { published:'publishedLabel', 'open-source':'openLabel', client:'clientLabel', preview:'previewLabel' };
  if (!labels[status]) throw new Error('status: published أو open-source أو client أو preview.');
  const mediaLayout = required(manifest.mediaLayout, 'mediaLayout');
  if (!['mobile', 'desktop'].includes(mediaLayout)) throw new Error('mediaLayout: mobile أو desktop.');
  if (!Array.isArray(manifest.categories) || !manifest.categories.length || manifest.categories.some(value => !['flutter','android','backend','client'].includes(value))) throw new Error('categories لازم تكون قائمة من flutter / android / backend / client.');
  const categories = [...new Set(manifest.categories)];
  if (status === 'client' && !categories.includes('client')) categories.push('client');
  if (!Array.isArray(manifest.tech) || !manifest.tech.length) throw new Error('أضف التقنيات في tech.');
  const tech = manifest.tech.map((value, index) => required(value, `tech[${index}]`));
  let url = null;
  if (status === 'published' || status === 'open-source') {
    const input = required(manifest.url, 'url');
    const parsed = new URL(input);
    if (parsed.protocol !== 'https:') throw new Error('الرابط لازم يبدأ بـ https://');
    if (status === 'published' && (parsed.hostname !== 'play.google.com' || parsed.pathname !== '/store/apps/details' || !parsed.searchParams.get('id'))) throw new Error('الرابط المنشور لازم يكون صفحة التطبيق على Google Play.');
    url = parsed.href;
  } else if (manifest.url) throw new Error('لـ client أو preview اترك url فارغًا.');
  const en = localized(manifest.en, 'en');
  const ar = localized(manifest.ar, 'ar');
  if (!Array.isArray(manifest.screenshots) || manifest.screenshots.length < 1 || manifest.screenshots.length > 3) throw new Error('أضف من صورة إلى 3 صور في screenshots.');
  const screenshots = [];
  for (const [index, item] of manifest.screenshots.entries()) {
    const source = resolve(dirname(manifestPath), required(item?.path, `screenshots[${index}].path`));
    const ext = extname(source).toLowerCase();
    if (!['.png','.jpg','.jpeg'].includes(ext)) throw new Error('الصور المدعومة: PNG و JPG فقط.');
    const file = `${id}-screen-${index + 1}${ext === '.jpeg' ? '.jpg' : ext}`;
    const target = join(root, 'assets', file);
    try { await stat(target); throw new Error(`اسم الصورة ${file} مستخدم بالفعل.`); }
    catch (error) { if (error.code !== 'ENOENT') throw error; }
    const info = await stat(source);
    if (info.size > 5 * 1024 * 1024) throw new Error(`الصورة ${source} أكبر من 5MB؛ صدّر نسخة أصغر.`);
    const buffer = await readFile(source);
    const [width, height] = dimensions(buffer, ext);
    if (!width || !height) throw new Error(`أبعاد الصورة ${source} غير صالحة.`);
    screenshots.push({ source, target, media:{ file, width, height, en:required(item.en, `screenshots[${index}].en`), ar:required(item.ar, `screenshots[${index}].ar`) } });
  }
  const project = { id, categories, tech, label:labels[status], url, mediaLayout, media:screenshots.map(item => item.media), en, ar };
  const contentPath = join(root, 'src', 'content.mjs');
  originalContent = await readFile(contentPath, 'utf8');
  const marker = 'export const projects = [\n';
  if (!originalContent.includes(marker)) throw new Error('تعذر العثور على قائمة المشاريع في src/content.mjs.');
  for (const item of screenshots) { await copyFile(item.source, item.target); addedFiles.push(item.target); }
  const record = JSON.stringify(project, null, 2).split('\n').map(line => `  ${line}`).join('\n');
  await writeFile(contentPath, originalContent.replace(marker, `${marker}${record},\n`));
  contentChanged = true;
  run('npm', ['run', 'build']);
  run('npm', ['test']);
  validated = true;
  for (const path of ['index.html','404.html','favicon.svg','robots.txt','sitemap.xml','.nojekyll','style.css','app.mjs','content.mjs','project.mjs']) await copyFile(join(root, 'dist', path), join(root, path));
  for (const path of ['ar','projects']) await cp(join(root, 'dist', path), join(root, path), { recursive:true, force:true });
  console.log(`\nتم تجهيز ${ar.title} بالعربي والإنجليزي.`);
  console.log(`راجع: http://localhost:4173/projects/${id}/ و http://localhost:4173/ar/projects/${id}/`);
  console.log('للمعاينة: npm run preview');
  console.log('بعد المراجعة: git add -A && git commit -m "Add new app" && git push origin main');
} catch (error) {
  if (!validated) {
    if (contentChanged) await writeFile(join(root, 'src', 'content.mjs'), originalContent);
    for (const path of addedFiles) await rm(path, { force:true });
    if (contentChanged) spawnSync('npm', ['run', 'build'], { cwd:root, stdio:'ignore' });
  }
  console.error(`فشل الإضافة: ${error.message}`);
  process.exitCode = 1;
}
