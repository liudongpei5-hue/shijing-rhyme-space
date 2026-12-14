import fs from 'node:fs';
import path from 'node:path';

// Keep exactly the same precomputed curves; pack their coordinates as Float32,
// which is the precision used by the WebGL geometry buffers. Each poem gets
// its own asset so opening one poem does not download the other nine.
const ids = ['qiyue','jianjia','taoyao','wuyi','caiwei','luming','shuoshu','mang','beifeng','jigu'];
const source = JSON.parse(fs.readFileSync('data/bundles-precomputed.json','utf8'));
fs.mkdirSync('data/optimized',{recursive:true});
for (const id of ids) {
  const chapters = JSON.parse(fs.readFileSync(`data/${id}-display.json`,'utf8'));
  const sentences = chapters.flatMap(chapter=>{
    let offset=0;
    return (chapter.text.match(/[^。？！]+[。？！]?/g)||[]).map(text=>{
      const count=[...text.replace(/[^\p{Script=Han}]/gu,'')].length;
      const entries=chapter.entries.slice(offset,offset+count);offset+=count;return entries;
    });
  });
  const key=sentences.map(entries=>entries.map(e=>`${e.chapter}:${e.index}:${e.char}:${e.position}`).join(',')).join('|');
  const curves=source[key];
  if(!curves)throw new Error(`Missing all-poem precomputation: ${id}`);
  const counts=curves.map(c=>c.points.length);
  const flat=curves.flatMap(c=>c.points.flat());
  const bytes=Buffer.alloc(flat.length*4);flat.forEach((v,i)=>bytes.writeFloatLE(v,i*4));
  // Check every coordinate before publishing compact data.
  flat.forEach((v,i)=>{if(Math.abs(bytes.readFloatLE(i*4)-v)>1e-6)throw new Error(`Coordinate changed: ${id}`);});
  const packed={chapters,key,counts,curves:curves.map(({points,...meta})=>meta),coordinates:bytes.toString('base64')};
  const file=path.join('data/optimized',`${id}.json`);
  fs.writeFileSync(file,JSON.stringify(packed));
  console.log(`${id}: ${curves.length} curves, ${Math.round(fs.statSync(file).size/1024)} KiB`);
}
