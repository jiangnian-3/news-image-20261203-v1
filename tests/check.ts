import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { counts, stories, also, timeline, audit } from '../content.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
const c = counts();
if (JSON.stringify(c) !== JSON.stringify({items:22,sourceChecked:15,attributed:3,scheduled:4,regions:8,scenes:13})) throw new Error(`Content counts: ${JSON.stringify(c)}`);
if (stories.length !== 13 || also.length !== 9 || timeline.length !== 6 || audit.length !== 4) throw new Error('Frozen sections have changed size');
if (!stories[1].status.includes('UNCONFIRMED')) throw new Error('Kim departure must be UNCONFIRMED');
if (!audit[0].headline.includes('FIRST REPORTED 1–2 DEC')) throw new Error('November temperature report must stay in audit strip');
if (also.some(x => x.bucket === undefined || !x.urls.length)) throw new Error('ALSO ON needs source/URL and status bucket');
const runs=[];
for(let i=0;i<2;i++){
  const temp=mkdtempSync(join(tmpdir(),`news-image-run-${i}-`));
  try {
    execFileSync(process.execPath,[join(root,'main.ts')],{cwd:'/',env:{PATH:process.env.PATH,MAKEFUN_OUTPUT_DIR:temp},stdio:'inherit',timeout:60_000});
    const bytes=readFileSync(join(temp,'entry.png'));
    if(bytes.length>1_048_576) throw new Error(`Run ${i+1}: PNG is ${bytes.length} bytes`);
    if(bytes.readUInt32BE(16)!==1024||bytes.readUInt32BE(20)!==1024) throw new Error(`Run ${i+1}: PNG is ${bytes.readUInt32BE(16)}x${bytes.readUInt32BE(20)}`);
    runs.push({bytes:bytes.length,sha256:(await import('node:crypto')).createHash('sha256').update(bytes).digest('hex')});
  } finally { rmSync(temp,{recursive:true,force:true}); }
}
if(runs[0].sha256!==runs[1].sha256)throw new Error(`Nondeterministic PNGs: ${JSON.stringify(runs)}`);
console.log(JSON.stringify({content:c,runs,identical:true},null,2));
