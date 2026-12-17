import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const number = String.raw`[+-]?(?:\d{1,3}(?:,\d{3})+(?!\d)|\d+)(?:\.\d+)?`;
const currencies = 'JPY|USD|MNT|EUR|¥|₮|€|円|米ドル|モンゴルトゥグルグ|иен|төгрөг|ам\\. ?доллар|евро';
const codes = new Map(Object.entries({
  '¥':'JPY','円':'JPY','иен':'JPY','米ドル':'USD','ам.доллар':'USD','ам. доллар':'USD',
  '₮':'MNT','төгрөг':'MNT','モンゴルトゥグルグ':'MNT','€':'EUR','евро':'EUR'
}));
const year = String.raw`(?<![\p{L}\d])([1-9]\d{3})`;
const dates = new RegExp(year + String.raw`(?:([/.-])(\d{1,2})\2(\d{1,2})(?!\d|[/.]\d|-\d)|\s*年\s*(\d{1,2})\s*月\s*(\d{1,2})\s*日|\s+оны\s+(\d{1,2})(?:\s*(?:дүгээр|дугаар|дэх|дахь))?\s+сарын\s+(\d{1,2})(?!\d))`, 'giu');
const before = new RegExp(String.raw`(?<![\p{L}\d.,])(${currencies})\s*(${number})(?![\d.,]\d|\d|千|万|億|兆)`, 'giu');
const after = new RegExp(String.raw`(?<![\d.,+\-])(${number})\s*(万|мянган|сая)?\s*(${currencies})(?![\p{Script=Latin}\p{Script=Cyrillic}])`, 'giu');
const weekdayJA = ['日','月','火','水','木','金','土'];
const weekdayMN = ['Ням','Даваа','Мягмар','Лхагва','Пүрэв','Баасан','Бямба'];
const weekdayEN = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
function quantize(n, scale){
  const [a,b=''] = n.replace(/[,\-+]/g,'').split('.');
  const negative = n.startsWith('-');
  let value=BigInt(a+b)*BigInt(scale);
  if (value===0n) return '0';
  let digits=value.toString().padStart(b.length+1,'0');
  if (b.length) digits=digits.slice(0,-b.length)+'.'+digits.slice(-b.length);
  return (negative ? '-' : '')+digits.replace(/(\.\d*?)0+$/,'$1').replace(/\.$/,'');
}
function collect(input, label){
  const facts=[], review=[];
  let t=input.normalize('NFKC').replace(/[−]/g,'-').replace(/[\u00a0\u202f]/g,' ');
  if (!t.trim()) review.push(label+': хоосон бичвэр');
  const seen=(type,value)=>facts.push({type,value});
  t=t.replace(dates,(full,y,sep,m1,d1,m2,d2,m3,d3,offset,original)=>{
    const m=Number(m1??m2??m3), d=Number(d1??d2??d3);
    const dt=new Date(Date.UTC(Number(y),m-1,d));
    if(dt.getUTCMonth()!==m-1 || dt.getUTCDate()!==d) review.push(label+': хүчингүй огноо');
    else {
      seen('date',y+'-'+String(m).padStart(2,'0')+'-'+String(d).padStart(2,'0'));
      const tail=original.slice(offset+full.length);
      const mark=tail.match(/^\s*\(([日月火水木金土])(?:曜日)?\)/u)
        ?? tail.match(/^\s*[,()]?\s*(Ням|Даваа|Мягмар|Лхагва|Пүрэв|Баасан|Бямба)\s+гар[аи]г/iu)
        ?? tail.match(/^\s*[,()]?\s*(Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday)\b/iu);
      if(mark){
        const day=mark[1].toLowerCase();
        const groups=[weekdayJA,weekdayMN,weekdayEN];
        if(!groups.some(g=>g[dt.getUTCDay()].toLowerCase()===day)) review.push(label+': огноо ба гараг зөрж байна');
      }
    }
    return ' '.repeat(full.length);
  });
  const money=(n,unit,c)=>{
    const lower=c.toLowerCase();
    const code=c==='¥' ? 'JPY_OR_CNY' : codes.get(lower)??c.toUpperCase();
    if(code==='JPY_OR_CNY') review.push(label+': ¥ тэмдэгт JPY эсвэл CNY байж болно; валютыг тодруулна уу');
    seen('money',code+' '+quantize(n,unit==='万'?10000:unit?.toLowerCase()==='мянган'?1000:unit?.toLowerCase()==='сая'?1000000:1));
  };
  t=t.replace(after,(full,n,unit,c)=>{money(n,unit,c);return ' '.repeat(full.length);});
  t=t.replace(before,(full,c,n)=>{money(n,undefined,c);return ' '.repeat(full.length);});
  if(/\p{Nd}/u.test(t)) review.push(label+': танигдаагүй тоо эсвэл огнооны бичлэг байна');
  return {facts,review};
}
function counts(facts){
  const found=new Map();
  for(const f of facts){const k=f.type+': '+f.value;found.set(k,1+(found.get(k)??0));}
  return found;
}
const minus=(a,b)=>[...a].flatMap(([fact,n])=>n>(b.get(fact)??0)?[{fact,count:n-(b.get(fact)??0)}]:[]);
export function check(source,draft){
  if(typeof source!=='string'||typeof draft!=='string') throw new TypeError('Both documents must be text');
  const a=collect(source,'Эх'),b=collect(draft,'Орчуулга');
  const x=counts(a.facts),y=counts(b.facts);
  const missing=minus(x,y),added=minus(y,x);
  const review=[...new Set([...a.review,...b.review])];
  if(!a.facts.length&&!b.facts.length) review.push('Тулгаж шалгах огноо, мөнгөн дүн олдсонгүй');
  return {status:missing.length||added.length?'difference':review.length?'review':'matched',missing,added,review,recognized:{source:a.facts.length,draft:b.facts.length}};
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href===import.meta.url) {
  const files=process.argv.slice(2);
  try{
    if(files.length!==2) throw new Error('Usage: node check.mjs source.txt translation.txt');
    const result=check(...files.map(f=>readFileSync(f,'utf8')));
    console.log(JSON.stringify(result,null,2));
    process.exitCode=result.status==='matched'?0:result.status==='difference'?1:2;
  }catch(e){console.error(e.message);process.exitCode=2;}
}
