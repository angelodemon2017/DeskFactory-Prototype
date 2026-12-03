// ОПИСАНИЕ ДОКУМЕНТОВ: заголовок и строки (подпись, поле, форматтер).
// Бланк (картинка doc_<тип>) рисуется арт-слоем, а тексты — кодом поверх.
// TODO(art): когда нарисуете бланки, подгоните ROW_Y0 / ROW_STEP / COL_* в Document.js под свою вёрстку.
import { fmtDate } from '../game/rules.js';

export const DOC_TYPES = {
  passport: { photo: true, title: 'ПАСПОРТ', rows: [['Имя', 'name'], ['Возраст', 'age'], ['Номер', 'id']] },
  resume: { photo: true, title: 'РЕЗЮМЕ', rows: [['Имя', 'name'], ['Профессия', 'skill'], ['Разряд', 'grade']] },
  health: { photo: true, title: 'МЕД. СПРАВКА', rows: [['Имя', 'name'], ['Годен до', 'until', fmtDate], ['Вывод', null, () => 'Годен к работе']] },
  serial: { photo: true, title: 'СЕРИЙНЫЙ ПАСПОРТ', rows: [['Тип', 'type'], ['Модель', 'model'], ['Серийный №', 'serial']] },
  order: { title: 'ЗАКАЗ-НАРЯД', rows: [['Модель', 'model'], ['Серийный №', 'serial'], ['Цена', 'price', (v) => `${v} $`]] },
  cert: { title: 'СЕРТ. БЕЗОПАСНОСТИ', rows: [['Действует до', 'until', fmtDate], ['Прошивка', 'firmware']] },
  techsheet: { photo: true, title: 'ТЕХ-ЛИСТ', rows: [['Модель', 'model'], ['Напряжение', 'volts', (v) => `${v} В`], ['Вес', 'weight', (v) => `${v} кг`]] },
  statement: { photo: true, title: 'ЗАЯВЛЕНИЕ', rows: [['Имя', 'name'], ['Просьба', 'ask']] },
  timesheet: { title: 'ТАБЕЛЬ', rows: [['Имя', 'name'], ['Прогулы', 'absent'], ['Отработано', 'absent', (v) => `${10 - v} дн.`]] },
};
