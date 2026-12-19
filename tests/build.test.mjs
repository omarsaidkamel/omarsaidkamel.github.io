import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,stat,readdir} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';

test('all static languages and case studies have valid local assets, anchor destinations and unique IDs',async()=>{
 const files=(await readdir('dist',{recursive:true})).filter(f=>f.endsWith('.html')&&f!=='404.html').map(f=>'dist/'+f);
 for(const file of files) {
  const html=await readFile(file,'utf8');
  const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(ids.length,new Set(ids).size);
  assert.ok(html.includes('<main'));
  for(const match of html.matchAll(/\b(?:src|href)="([^"]+)"/g)) {
   const url=match[1];
   if(url.startsWith('#')){assert.ok(ids.includes(url.slice(1)),url);continue;}
   if(/^[a-z]+:/i.test(url)) continue;
   const path=resolve(dirname(file),url.split('#')[0]);
   assert.ok(path.startsWith(resolve('dist')),'All references stay inside the site');
   const s=await stat(path);
   if(s.isDirectory())await stat(resolve(path,'index.html'));
  }
 }
});
test('project destinations and case studies are present without JavaScript',async()=>{
 for(const locale of ['en','ar']){
  const prefix=locale==='ar'?'ar/':'';
  const home=await readFile('dist/'+prefix+'index.html','utf8');
  for(const id of ['aldar','wamda','sahh','employee','course']){
   assert.ok(home.includes('href="./projects/'+id+'/"'));
   const page=await readFile('dist/'+prefix+'projects/'+id+'/index.html','utf8');
   assert.ok(page.includes('PROJECT HIGHLIGHTS')||page.includes('أبرز خصائص المشروع'));
   if(id==='wamda')assert.ok(page.includes('https://play.google.com/store/apps/details?id=com.omarsaidkamel.wamda'));
  }
 }
});
test('social preview and Pages support files are included',async()=>{
 for(const file of ['assets/social-preview.png','.nojekyll','robots.txt','sitemap.xml','404.html']) assert.ok(await stat('dist/'+file));
});
