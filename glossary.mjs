// Small, reviewable terminology table, not a general translation model.
// Bare Mongolian weekday names can also be personal names. We only replace them
// when the WHOLE input is a term, or when they are a short heading before ':'.
export const GLOSSARY_VERSION = "2.0.0-weekdays-1";
export const WEEKDAYS = Object.freeze([
  { mn: "Даваа гараг", stem: "Даваа", ko: "월요일", en: "Monday", ja: "月曜日" },
  { mn: "Мягмар гараг", stem: "Мягмар", ko: "화요일", en: "Tuesday", ja: "火曜日" },
  { mn: "Лхагва гараг", stem: "Лхагва", ko: "수요일", en: "Wednesday", ja: "水曜日" },
  { mn: "Пүрэв гараг", stem: "Пүрэв", ko: "목요일", en: "Thursday", ja: "木曜日" },
  { mn: "Баасан гараг", stem: "Баасан", ko: "금요일", en: "Friday", ja: "金曜日" },
  { mn: "Бямба гараг", stem: "Бямба", ko: "토요일", en: "Saturday", ja: "土曜日" },
  { mn: "Ням гараг", stem: "Ням", ko: "일요일", en: "Sunday", ja: "日曜日" },
]);
const MONTHS_MN = ["Нэгдүгээр", "Хоёрдугаар", "Гуравдугаар", "Дөрөвдүгээр", "Тавдугаар", "Зургаадугаар", "Долдугаар", "Наймдугаар", "Есдүгээр", "Аравдугаар", "Арван нэгдүгээр", "Арван хоёрдугаар"];
const MONTHS_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const TERMS = Object.freeze([
  ...WEEKDAYS,
  ...MONTHS_MN.map((name, index) => ({ mn: name + " сар", ko: (index + 1) + "월", en: MONTHS_EN[index], ja: (index + 1) + "月", ...(index === 5 ? { mnAliases: ["Зургадугаар сар"] } : index === 6 ? { mnAliases: ["Долоодугаар сар"] } : {}) })),
  { mn: "Би хэрхэн ажилладаг вэ?", ko: "나는 어떻게 일하는가?", en: "How do I work?", ja: "私はどう働くか？" },
  { mn: "Монгол хэл", ko: "몽골어", en: "Mongolian", ja: "モンゴル語" },
  { mn: "Солонгос хэл", ko: "한국어", en: "Korean", ja: "韓国語" },
  { mn: "Англи хэл", ko: "영어", en: "English", ja: "英語" },
]);
const normalized = text => text.normalize("NFC").trim().replace(/\s+/gu, " ").toLocaleLowerCase();
function aliases(term, source) {
  return source === "mn"
    ? [term.mn, ...(term.stem ? [term.stem + " гариг", term.stem] : []), ...(term.mnAliases || [])] : [term[source]];
}
export function exactGlossary(text, source, target) {
  if (typeof text !== "string" || !["mn","ja","ko","en"].includes(source) || !["mn","ja","ko","en"].includes(target) || !text || source === target) return null;
  const key = normalized(text);
  for (const term of TERMS) {
    if (term[target] && aliases(term, source).some(value => value && normalized(value) === key)) {
      return { text: term[target], source, target, provider: "SysTech толь", glossaryApplied: true };
    }
  }
  // Preserve punctuation on a complete single-term label, never rewrite prose.
  const match = text.trim().match(/^(.+?)([.!:;。！？]+)$/u);
  if (match) {
    const found = exactGlossary(match[1], source, target);
    if (found) return { ...found, text: found.text + match[2] };
  }
  return null;
}
export function weekdayHeading(text, source, target) {
  const match = text.match(/^([^:：\n]{1,40})([:：])\s*(.+)$/u);
  if (!match) return null;
  const term = WEEKDAYS.find(row => aliases(row, source).some(value => value && normalized(value) === normalized(match[1])));
  return term?.[target] ? { prefix: term[target] + match[2] + " ", rest: match[3] } : null;
}
function escaped(text) { return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
export function requiredWeekdays(text, source) {
  return WEEKDAYS.filter(term => {
    if (source === "mn") return new RegExp("(?<![\\p{L}])" + escaped(term.stem) + "\\s+гар[аи]г", "iu").test(text);
    if (source === "en") return new RegExp("\\b" + term.en + "(?:s)?\\b", "iu").test(text);
    return (source === "ko" || source === "ja") && text.includes(term[source]);
  });
}
export function missingWeekdays(text, translated, source, target) {
  return requiredWeekdays(text, source).filter(term => {
    const expected = target === "mn" ? term.stem : term[target];
    return typeof expected === "string" && !normalized(translated).includes(normalized(expected));
  });
}
