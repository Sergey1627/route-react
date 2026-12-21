export const categories = ['Лагерь', 'Треккинг', 'Кухня'];
export const products = [
  ['tent','Палатка «Кедр»','Лагерь',950,'camp','Хит','2 места · 2,4 кг','Ветрозащитная двухслойная палатка с двумя входами и тамбуром.'],
  ['sleep','Спальник «Север»','Лагерь',480,'camp','Для начинающих','Комфорт до +2 °C','Синтетический спальник для прохладных ночей и влажной погоды.'],
  ['mat','Коврик «Иней»','Лагерь',320,'camp','','Толщина 5 см','Самонадувной коврик с изоляцией от холодной земли.'],
  ['pack','Рюкзак «Перевал»','Треккинг',590,'trail','Новинка','55 л · 1,7 кг','Треккинговый рюкзак с поясным ремнём и чехлом от дождя.'],
  ['poles','Палки «Гранит»','Треккинг',290,'trail','','110–135 см','Складные алюминиевые палки с регулируемой длиной.'],
  ['light','Фонарь «Маяк»','Треккинг',240,'trail','','350 лм · USB-C','Налобный фонарь с красным светом и зарядкой по USB-C.'],
  ['stove','Горелка «Искра»','Кухня',390,'campfire','Скидка','2,8 кВт · 105 г','Компактная газовая горелка для приготовления еды на стоянке. Баллон выдаётся отдельно.'],
  ['cook','Посуда «Привал»','Кухня',310,'campfire','','На 2–3 человека','Котелок, крышка-сковорода и две миски складываются друг в друга.']
].map(([id,title,category,price,image,badge,spec,description]) => ({id,title,category,price,image,badge,spec,description}));
export const money = value => new Intl.NumberFormat('ru-RU').format(value) + ' ₽';
export const find = id => products.find(product => product.id === id);
export const demoReviews = [
  {name:'Аня', text:'Взяли палатку на выходные. Нам показали, как поставить её ещё до выезда.', rating:5},
  {name:'Илья', text:'У рюкзака оказался удобный пояс. На подъёме с водой и едой это очень заметно.', rating:5},
  {name:'Марина', text:'Забрала комплект вечером после работы. Горелка и посуда заняли совсем мало места.', rating:5}
];
export const questions = [
  ['Что входит в стоимость?', 'Аренда за указанное число суток и проверка снаряжения при выдаче. Доставка рассчитывается отдельно.'],
  ['Можно ли осмотреть комплект?', 'Да. При самовывозе можно раскрыть палатку, примерить рюкзак и проверить комплектность.'],
  ['Как оформить возврат?', 'Выберите дату возврата при бронировании. Сдайте комплект в пункт выдачи до 20:00.']
];
export function read(key, fallback) {
  try { return JSON.parse(localStorage.getItem('route-' + key)) ?? fallback; }
  catch { return fallback; }
}
export function save(key, value) {
  try { localStorage.setItem('route-' + key, JSON.stringify(value)); } catch {}
}
export function days(value) { return Math.max(1, Math.min(30, Math.trunc(Number(value)) || 1)); }
export function remember(id) {
  save('recent', [id, ...read('recent', []).filter(item => item !== id)].slice(0, 3));
}
export function totals(cart, promo, delivery = true) {
  const subtotal = Object.entries(cart).reduce((sum, [id, length]) => sum + (find(id)?.price ?? 0) * days(length), 0);
  const discount = promo.trim().toUpperCase() === 'TRAIL5' ? Math.floor(subtotal * 0.05) : 0;
  const shipping = delivery && subtotal > 0 && subtotal < 4500 ? 490 : 0;
  return {subtotal, discount, shipping, total: subtotal - discount + shipping, remaining: Math.max(0,4500 - subtotal)};
}
export function filter(items, {query,category,limit,sort,favoritesOnly}, favorites) {
  return items.filter(p => p.title.toLowerCase().includes(query.trim().toLowerCase()) &&
    (!category || p.category === category) && p.price <= Number(limit) &&
    (!favoritesOnly || favorites.includes(p.id))).sort((a,b) => {
      if (sort === 'high') return b.price - a.price;
      if (sort === 'name') return a.title.localeCompare(b.title, 'ru');
      return a.price - b.price;
    });
}
export function validate(form) {
  const errors = {};
  for (const field of form.querySelectorAll('[required]')) {
    const value = field.value.trim();
    let message = '';
    if (!value || (field.type === 'checkbox' && !field.checked)) message = 'Заполните обязательное поле.';
    else if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) message = 'Введите корректную почту.';
    else if (field.type === 'tel' && !/^\+?[\d\s()\-]{10,20}$/.test(value)) message = 'Введите номер телефона.';
    else if (field.type === 'date' && field.validity.rangeUnderflow) message = 'Выберите сегодняшнюю дату или позже.';
    if (message) errors[field.name] = message;
  }
  return errors;
}
export const today = () => new Date(Date.now() - new Date().getTimezoneOffset()*60000).toISOString().slice(0,10);
