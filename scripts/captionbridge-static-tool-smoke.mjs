import assert from 'node:assert/strict';
import {readFileSync,copyFileSync,mkdtempSync,rmSync,realpathSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {tmpdir} from 'node:os';
import {join,relative,isAbsolute} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
const root=fileURLToPath(new URL('../',import.meta.url)),pins={"apps/desktop/public/tools/captionbridge/app.js":{"name":"app.js","bytes":6564,"sha256":"7a36b5f0bd3283cdcfb82be7c696f0f5f82e4f26bf16153d5aa31884a96c9760"},"apps/desktop/public/tools/captionbridge/core.js":{"name":"core.js","bytes":7112,"sha256":"83e8bc275a088c8721c4c824f3b06bab4f01541f61c04ad5911f61bdcaa48cab"},"apps/desktop/public/tools/captionbridge/index.html":{"name":"index.html","bytes":3700,"sha256":"e911b7f8397bfd77b9f9a322ff31c6f61be9f37a43b01080c3da90fd6aeb96cf"},"apps/desktop/public/tools/captionbridge/LICENSE":{"name":"LICENSE","bytes":1078,"sha256":"120679376dbffc7d6796f5191d521af94a25598b9c3da1ddc90b3c4b6429c2a6"},"apps/desktop/public/tools/captionbridge/README.md":{"name":"README.md","bytes":3220,"sha256":"a43b37b123825db89a1fc6be0f5f6b87043f44ac2ba637548918b044dc28cf5c"},"apps/desktop/public/tools/captionbridge/style.css":{"name":"style.css","bytes":1994,"sha256":"c0132c2773b665d4a829624881e819cd259cc29eea32af529d50af6623af9e60"},"scripts/fixtures/seedbank/captionbridge/test-cjs.fixture":{"name":"test.cjs","bytes":8465,"sha256":"ab6032e1a6b680b052070888002cc186ebdb14acfe7e966238ec3612dde4141a"}};
const runtime=join(root,'apps/desktop/public/tools/captionbridge');
assert.deepEqual(readdirSync(runtime).sort(),['LICENSE','README.md','app.js','core.js','index.html','style.css'].sort());
for(const [p,f] of Object.entries(pins)){let b=readFileSync(join(root,p));assert.equal(b.length,f.bytes);assert.equal(createHash('sha256').update(b).digest('hex'),f.sha256);}
let studio=readFileSync(join(root,'apps/desktop/public/studio.html'),'utf8');
assert.match(studio,/href="\.\/tools\/captionbridge\/index\.html" target="_blank" rel="noopener noreferrer"/);
assert.match(studio,/no timeline writes, media processing, transcription, or rights claim/);
assert.match(readFileSync(join(runtime,'index.html'),'utf8'),/connect-src 'none'/);
assert.doesNotMatch(readFileSync(join(runtime,'app.js'),'utf8'),/\blocalStorage\b|\bpostMessage\s*\(|\bBroadcastChannel\b|\bfetch\s*\(|\bAudioContext\b|\bMediaRecorder\b/);
const base=realpathSync(tmpdir()),dir=mkdtempSync(join(base,'paracut-captionbridge-'));
try{
 for(const [p,f] of Object.entries(pins))copyFileSync(join(root,p),join(dir,f.name));
 const env={...process.env};delete env.NODE_TEST_CONTEXT;
 const r=spawnSync(process.execPath,['--test','--test-reporter=spec','test.cjs'],{cwd:dir,env,encoding:'utf8',timeout:30000,windowsHide:true});
 assert.equal(r.status,0,r.stdout+r.stderr);
 assert.match(r.stdout,/tests 8(?:\r?\n|$)/);assert.match(r.stdout,/pass 8(?:\r?\n|$)/);assert.match(r.stdout,/fail 0(?:\r?\n|$)/);console.log(r.stdout);
}finally{const actual=realpathSync(dir),rel=relative(base,actual);assert.ok(rel&&!rel.startsWith('..')&&!isAbsolute(rel)&&rel.startsWith('paracut-captionbridge-'));rmSync(actual,{recursive:true,force:true});}
console.log('CaptionBridge exact original source, isolated static route, and retained 8/8 tests PASS.');
