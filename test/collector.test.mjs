import {pathToFileURL} from 'node:url';
import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,copyFile,writeFile,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,dirname,resolve} from 'node:path';
import {spawnSync} from 'node:child_process';

test('collector removes a stored false positive and does not mask a failed Claude source',async()=>{
 const root=await mkdtemp(join(tmpdir(),'reset-collector-test-'));
 try {
  for(const dir of ['src','data','scripts'])await mkdir(join(root,dir));
  for(const file of ['scripts/collect.mjs','scripts/topic-heat-refresh.mjs','src/evidence.mjs','src/tracking-audit.mjs','src/platform-state.mjs','src/announcement-time.mjs','src/x-relay.mjs','src/collection-request.mjs'])await copyFile(new URL('../'+file,import.meta.url),join(root,file));
  const id='2098300998968357218';
  const recovered=JSON.parse(await readFile(new URL('./fixtures/nov2-banked-event.json',import.meta.url),'utf8'));
  // This scenario tests unrelated source health with the targeted backfill already stored.
  await writeFile(join(root,'data/events.json'),JSON.stringify([recovered,{id,author:'thsottiaux',sourceUrl:`https://x.com/thsottiaux/status/${id}`,kind:'signal',state:'unconfirmed',fullText:'Codex usage has been declining.',truncated:false,verifiedAt:'2026-09-01',publishedAt:'2026-09-01',rulesVersion:'old'}]));
  await writeFile(join(root,'data/health.json'),JSON.stringify({lastSuccessAt:'2026-09-01',platforms:{claude:{lastSuccessAt:'2026-09-01'}}}));
  await writeFile(join(root,'data/platforms.json'),JSON.stringify({codex:{},claude:{}}));
  await writeFile(join(root,'mock.mjs'),`const calls={};globalThis.fetch=async input=>{
   const u=new URL(input),handle=u.pathname.split('/')[3],author=handle==='id:1633874951508721686'?'OpenAIDevs':handle;
   if(u.pathname.includes('/profile/')){
    calls[author]=(calls[author]||0)+1;
    if(author==='OpenAIDevs'&&calls[author]===1)return new Response('',{status:404});
    if(author==='AnthropicAI')return new Response('',{status:503});
    const authors=['thsottiaux','OpenAIDevs','OpenAI','ClaudeDevs','AnthropicAI','claudeai'];
    const id=String(100+authors.indexOf(author));
    return Response.json({code:200,results:[{id,url:'https://x.com/'+author+'/status/'+id,author:{screen_name:author,...(author==='OpenAIDevs'?{id:'1633874951508721686'}:{})},text:'Hello world'}]});
   }
   return new Response('');
  };`);
  const result=spawnSync(process.execPath,['--import',pathToFileURL(join(root,'mock.mjs')).href,join(root,'scripts/collect.mjs')],{encoding:'utf8',timeout:10000,env:{...process.env,ENABLE_PAID_X_API:'false'}});
  assert.equal(result.status,0,result.stderr);
  const health=JSON.parse(await readFile(join(root,'data/health.json'),'utf8'));
  assert.equal(health.platforms.codex.status,'ok'); // Zero matching candidates is valid.
  assert.equal(health.platforms.claude.status,'degraded');
  assert.equal(health.platforms.claude.lastSuccessAt,'2026-09-01');
  assert.equal(health.status,'degraded');
  assert.equal(health.lastSuccessAt,'2026-09-01');
  assert.deepEqual(JSON.parse(await readFile(join(root,'data/events.json'),'utf8')).map(e=>e.id),[recovered.id]);
  assert.equal(JSON.parse(await readFile(join(root,'data/platforms.json'),'utf8')).codex.latest.id,recovered.id);
 } finally {if(dirname(resolve(root))===resolve(tmpdir()))await rm(root,{recursive:true,force:true});}
});

test('collector retains history and a valid new reset when another candidate fails validation',async()=>{
 const root=await mkdtemp(join(tmpdir(),'reset-collector-mixed-'));
 try {
  for(const dir of ['src','data','scripts'])await mkdir(join(root,dir));
  for(const file of ['scripts/collect.mjs','scripts/topic-heat-refresh.mjs','src/evidence.mjs','src/tracking-audit.mjs','src/platform-state.mjs','src/announcement-time.mjs','src/x-relay.mjs','src/collection-request.mjs'])await copyFile(new URL('../'+file,import.meta.url),join(root,file));
  const recovered=JSON.parse(await readFile(new URL('./fixtures/nov2-banked-event.json',import.meta.url),'utf8'));
  const time=Date.now()-10000;
  const good=((BigInt(time)-1288834974657n)<<22n).toString();
  const bad=((BigInt(time+1)-1288834974657n)<<22n).toString();
  const url=id=>'https://x.com/thsottiaux/status/'+id;
  await writeFile(join(root,'data/events.json'),JSON.stringify([recovered]));
  await writeFile(join(root,'data/health.json'),JSON.stringify({lastSuccessAt:'2026-09-01',platforms:{codex:{lastSuccessAt:'2026-09-01'}}}));
  await writeFile(join(root,'data/platforms.json'),JSON.stringify({codex:{},claude:{}}));
  await writeFile(join(root,'mock.mjs'),`globalThis.fetch=async input=>{
   const u=new URL(input),handle=u.pathname.split('/')[3],author=handle==='id:1633874951508721686'?'OpenAIDevs':handle;
   if(u.pathname.includes('/profile/')){
    const authors=['thsottiaux','OpenAIDevs','OpenAI','ClaudeDevs','AnthropicAI','claudeai'];
    const ids=author==='thsottiaux'?[${JSON.stringify(bad)},${JSON.stringify(good)}]:[String(100+authors.indexOf(author))];
    return Response.json({code:200,results:ids.map(id=>({id,url:'https://x.com/'+author+'/status/'+id,author:{screen_name:author,...(author==='OpenAIDevs'?{id:'1633874951508721686'}:{})},text:author==='thsottiaux'?'Codex usage limits changed.':'Hello world'}))});
   }
   const target=u.searchParams.get('url');
   const body=target===${JSON.stringify(url(good))}?'OK fine. Reset landing tomorrow by 4pm PST. Merry GPT-6.3 Astra.':'Codex usage limits changed. '+'a'.repeat(20001);
   if(target)return Response.json({url:target,author_url:'https://x.com/thsottiaux',html:'<blockquote><p>'+body+'</p><a href="'+target+'">date</a></blockquote>'});
   return new Response('');
  };`);
  const result=spawnSync(process.execPath,['--import',pathToFileURL(join(root,'mock.mjs')).href,join(root,'scripts/collect.mjs')],{encoding:'utf8',timeout:10000,env:{...process.env,ENABLE_PAID_X_API:'false'}});
  assert.equal(result.status,0,result.stderr);
  const health=JSON.parse(await readFile(join(root,'data/health.json'),'utf8'));
  assert.equal(health.platforms.codex.status,'degraded');
  assert.equal(health.platforms.codex.lastSuccessAt,'2026-09-01');
  assert.ok(health.failedPosts.some(x=>x.url===url(bad)&&x.error==='Invalid full text'));
  assert.deepEqual(JSON.parse(await readFile(join(root,'data/events.json'),'utf8')).map(e=>e.id),[good,recovered.id]);
  const {codex}=JSON.parse(await readFile(join(root,'data/platforms.json'),'utf8'));
  assert.equal(codex.reset.sourceUrl,url(good));
  assert.equal(codex.reset.state,'announced');
  assert.equal(codex.reset.timeKind,'deadline');
 } finally {if(dirname(resolve(root))===resolve(tmpdir()))await rm(root,{recursive:true,force:true});}
});
