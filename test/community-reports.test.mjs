import test from 'node:test';
import assert from 'node:assert/strict';
import {cp,mkdtemp,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {locales} from '../src/locales.mjs';
import {localePath} from '../src/shared.mjs';

test('community reports build in every locale without changing official tracking or RSS',async()=>{
 const root=await mkdtemp(join(tmpdir(),'reset-community-build-'));
 try{
  for(const name of ['src','scripts','data','public'])await cp(new URL('../'+name,import.meta.url),join(root,name),{recursive:true});
  const result=spawnSync(process.execPath,[join(root,'scripts/build.mjs')],{encoding:'utf8',timeout:60000});
  assert.equal(result.status,0,result.stderr);
  const links=['https://www.reddit.com/r/codex/comments/1yl1d27/i_just_got_a_free_reset_check_your_app/','https://www.reddit.com/r/codex/comments/1ym3to2/my_codex_weekly_limit_automatically_has_been/'];
  const titles=new Set();
  for(const lang of Object.keys(locales)){
   const html=await readFile(join(root,'dist',localePath(lang),'index.html'),'utf8');
   const card=html.match(/<section class="source-health" aria-label="([^"]+)">([\s\S]*?)<\/section>/);
   assert.ok(card,lang);
   titles.add(card[1]);
   for(const link of links)assert.ok(card[2].includes(link),lang);
   assert.match(card[2],/<p>[^<]+<\/p>/);
  }
  assert.equal(titles.size,Object.keys(locales).length,'Each locale must have a localized title');
  for(const path of ['feed.xml','events.json','platforms.json']){
   const official=await readFile(join(root,'dist',path),'utf8');
   for(const link of links)assert.ok(!official.includes(link),path);
  }
 }finally{await rm(root,{recursive:true,force:true});}
});

