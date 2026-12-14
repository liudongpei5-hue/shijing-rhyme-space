import qiyue from '../data/optimized/qiyue.json';

type PackedPoem = typeof qiyue;
export type SavedCurve = { points: number[][]; id: string; pair: string; transition: string; width: number };
export const precomputed: Record<string, SavedCurve[]> = {};

export const poems = {
  qiyue:{title:'七月',section:'豳风'},jianjia:{title:'蒹葭',section:'秦风'},
  taoyao:{title:'桃夭',section:'周南'},wuyi:{title:'无衣',section:'秦风'},
  caiwei:{title:'采薇',section:'小雅'},luming:{title:'鹿鸣',section:'小雅'},
  shuoshu:{title:'硕鼠',section:'魏风'},mang:{title:'氓',section:'卫风'},
  beifeng:{title:'北风',section:'邶风'},jigu:{title:'击鼓',section:'邶风'},
} as const;
export type PoemId = keyof typeof poems;

function unpack(pack: PackedPoem) {
  const binary=atob(pack.coordinates);
  const bytes=Uint8Array.from(binary,c=>c.charCodeAt(0));
  const view=new DataView(bytes.buffer);
  let offset=0;
  precomputed[pack.key]=pack.curves.map((curve,i)=>({
    ...curve,
    points:Array.from({length:pack.counts[i]},()=>Array.from({length:3},()=>{
      const value=view.getFloat32(offset,true);offset+=4;return value;
    })),
  }));
  if(offset!==bytes.byteLength)throw new Error('Invalid poem coordinate data');
  return pack.chapters;
}
export const initialPoem=unpack(qiyue);
const loaded=new Map<PoemId,typeof initialPoem>([['qiyue',initialPoem]]);
const loaders={
  jianjia:()=>import('../data/optimized/jianjia.json'),taoyao:()=>import('../data/optimized/taoyao.json'),
  wuyi:()=>import('../data/optimized/wuyi.json'),caiwei:()=>import('../data/optimized/caiwei.json'),
  luming:()=>import('../data/optimized/luming.json'),shuoshu:()=>import('../data/optimized/shuoshu.json'),
  mang:()=>import('../data/optimized/mang.json'),beifeng:()=>import('../data/optimized/beifeng.json'),
  jigu:()=>import('../data/optimized/jigu.json'),
};
export async function loadPoem(id:PoemId) {
  const cached=loaded.get(id);if(cached)return cached;
  if(id==='qiyue')return initialPoem;
  const pack=(await loaders[id]()).default;
  const chapters=unpack(pack as PackedPoem);loaded.set(id,chapters);return chapters;
}
