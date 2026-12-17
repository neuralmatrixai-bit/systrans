import test from 'node:test';
import assert from 'node:assert/strict';
import {check} from './check.mjs';
import {TERMS,exactGlossary,missingWeekdays,weekdayHeading} from './glossary.mjs';
const cases=[
 ['２０２７年１月６日（水） 12.5万円','2027 оны 1 дүгээр сарын 6-нд 125,000 иен','matched'],
 ['2027-01-06 11,000円','2027-01-07 11,000 иен','difference'],
 ['2027-01-06 11,000円','2027-01-06 12,000 иен','difference'],
 ['USD 25.01','25.01 ам. доллар','matched'],
 ['USD 25','25 EUR','difference'],
 ['MNT 1000000','1 сая төгрөг','matched'],
 ['2028/02/29','2028年2月29日','matched'],
 ['2027/02/29','2027年2月29日','review'],
 ['2027年1月6日(木)','2027-01-06','review'],
 ['11,000円と11,000円','11000 иен','difference'],
 ['+20 EUR','20 евро','matched'],
 ['-20 EUR','20 евро','difference'],
 ['JPY 1,000.50','1000.500 円','matched'],
 ['1/6','January 6','review'],
 ['¥11,000','¥11,000','review'],
 ['2027-01-06 15:30','2027-01-06 15:30','review'],
 ['2027-01-06','2027-01-06','matched'],
 ['Hello','Сайн байна уу','review'],
 ['',' ','review'],
 ['2027-01-06','2027-01-06 22 JPY','difference'],
 ['1,23円','123 иен','difference'],
 ['2027-01-06 10 JPY 20 EUR','20 евро, 10 иен, 2027 оны 1 сарын 6','matched']
];
for (const [i,[a,b,want]] of cases.entries()) test('fact case '+(i+1),()=>assert.equal(check(a,b).status,want));
for(const row of TERMS) test('glossary: '+row.en,()=>{
 for(const src of ['mn','ja','ko','en'])for(const dst of ['mn','ja','ko','en'])
  if(src!==dst) assert.equal(exactGlossary(row[src],src,dst)?.text,row[dst]);
});
test('does not rewrite prose',()=>assert.equal(exactGlossary('Лхагва өнөөдөр ирнэ','mn','ja'),null));
test('recognizes a weekday heading',()=>assert.equal(weekdayHeading('水曜日: テスト','ja','mn').prefix,'Лхагва гараг: '));
test('detects wrong weekday term',()=>assert.equal(missingWeekdays('Лхагва гараг','木曜日','mn','ja').length,1));
test('returns actual changed facts',()=>assert.deepEqual(check('11,000円','12,000 иен').added,[{fact:'money: JPY 12000',count:1}]));
