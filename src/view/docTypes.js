// ОПИСАНИЕ ДОКУМЕНТОВ: заголовок и строки (подпись, поле, форматтер).
// Бланк (картинка doc_<тип>) рисуется арт-слоем, а тексты — кодом поверх.
// TODO(art): когда нарисуете бланки, подгоните ROW_Y0 / ROW_STEP / COL_* в Document.js под свою вёрстку.
import { fmtDate } from '../game/rules.js';
import { gradeFromFw } from '../game/characters.js';

// Правка Вадима: имя и фамилия — два отдельных поля. В данных имя одной строкой «Имя Фамилия»
// (правило «имя совпадает буква в букву» сверяет строку целиком), на бланке — две строки.
const first = (n = '') => (n.indexOf(' ') < 0 ? n : n.slice(0, n.indexOf(' ')));
const last = (n = '') => (n.indexOf(' ') < 0 ? '—' : n.slice(n.indexOf(' ') + 1));
const NAME_ROWS = [['Имя', 'name', first], ['Фамилия', 'name', last]];
// 4-й элемент строки — опции: opt — строка только если поле есть; hideIf — скрыть, если есть другое поле.

export const DOC_TYPES = {
  passport: { photo: true, title: 'ПАСПОРТ', rows: [...NAME_ROWS, ['Возраст', 'age'], ['Номер', 'id']] },
  resume: { photo: true, title: 'РЕЗЮМЕ', rows: [...NAME_ROWS, ['Профессия', 'skill'], ['Разряд', 'grade']] },
  health: { photo: true, title: 'МЕД. СПРАВКА', rows: [...NAME_ROWS, ['Годен до', 'until', fmtDate], ['Вывод', null, () => 'Годен к работе']] },
  serial: { photo: true, title: 'СЕРИЙНЫЙ ПАСПОРТ', rows: [['Тип', 'type'], ['Модель', 'model'], ['Серийный №', 'serial'], ['Профессия', 'prof', null, { opt: true }]] },
  order: { title: 'ЗАКАЗ-НАРЯД', rows: [['Модель', 'model'], ['Серийный №', 'serial'], ['Цена', 'price', (v) => `${v} $`]] },
  cert: { title: 'СЕРТ. БЕЗОПАСНОСТИ', rows: [['Действует до', 'until', fmtDate], ['Прошивка', 'firmware'], ['Разряд', 'firmware', (v) => String(gradeFromFw(v)), { p2: true, opt: true }]] },
  techsheet: { photo: true, title: 'ТЕХ-ЛИСТ', rows: [['Модель', 'model'], ['Напряжение', 'volts', (v) => `${v} В`], ['Вес', 'weight', (v) => `${v} кг`, { hideIf: 'prof' }], ['Профессия', 'prof', null, { opt: true }], ['Разряд', 'grade', null, { opt: true }]] },
  statement: { photo: true, title: 'ЗАЯВЛЕНИЕ', rows: [...NAME_ROWS, ['Профессия', 'prof', null, { opt: true }], ['Просьба', 'ask']] },
  timesheet: { title: 'ТАБЕЛЬ', rows: [...NAME_ROWS, ['Прогулы', 'absent'], ['Отработано', 'absent', (v) => `${10 - v} дн.`]] },
};

// строки бланка с учётом опций (что показывать для этих данных)
export function rowsFor(type, data, p2 = false) {
  return DOC_TYPES[type].rows.filter(([, field, , o]) => {
    if (!o) return true;
    if (o.p2 && !p2) return false;
    if (o.opt && (field ? data[field] == null : false)) return false;
    if (o.hideIf && data[o.hideIf] != null) return false;
    return true;
  });
}
