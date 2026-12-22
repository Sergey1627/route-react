import React,{useState} from 'react';
import {Link} from 'react-router-dom';
import {Card} from './Catalog.jsx';
import {demoReviews,questions,money,days,validate,today,save} from './model.js';

export function Carousel() {
  const [index,setIndex] = useState(0);
  const review = demoReviews[index];
  const step = n => setIndex(i=>(i+n+demoReviews.length)%demoReviews.length);
  return <div className="carousel panel position-relative"><div className="carousel-item active" aria-live="polite"><blockquote className="m-0 text-center"><p>«{review.text}»</p><span className="small">{review.name}</span></blockquote></div><button className="carousel-control-prev" onClick={()=>step(-1)} aria-label="Предыдущий отзыв">‹</button><button className="carousel-control-next" onClick={()=>step(1)} aria-label="Следующий отзыв">›</button></div>;
}
export function Home({shop}) {
  return <>
    <div className="hero"><div className="hero__copy"><p className="tag"><span className="hero__signal" aria-hidden="true"><i/><i/><i/></span>Прокат для походов</p><h1>Снаряжение для вашего маршрута</h1><p className="lead my-4">Палатки, рюкзаки и походная кухня на выходные или длинный переход.</p><Link className="btn cta" to="/catalog">Выбрать снаряжение</Link><button className="btn btn-outline-light ms-2" onClick={()=>document.getElementById('how').scrollIntoView()}>Как взять в прокат</button></div></div>
    <section className="section"><div className="stat-grid"><div><strong>{shop.products.length}</strong>позиций в каталоге</div><div><strong>3</strong>раздела снаряжения</div><div><strong>1–30</strong>суток аренды</div></div></section>
    <section className="section pt-0" data-reveal><h2>Популярное снаряжение</h2><div className="gear-grid mt-4">{['tent','pack','stove'].map(shop.find).filter(Boolean).map(p=><Card key={p.id} p={p}/>)}</div></section>
    <section id="how" className="section pt-0" data-reveal><h2>Как взять в прокат</h2><div className="step-grid mt-4"><div><strong>Выберите комплект</strong><p className="mb-0">Уточните параметры и срок.</p></div><div><strong>Оставьте заявку</strong><p className="mb-0">Укажите дату и способ выдачи.</p></div><div><strong>Проверьте снаряжение</strong><p className="mb-0">Осмотрите комплект при получении.</p></div></div></section>
    <section className="section pt-0" data-reveal><h2>Отзывы о прокате</h2><p className="muted">Примеры отзывов</p><Carousel/><Link className="btn ghost mt-3" to="/reviews">Оставить отзыв</Link></section>
    <section className="panel"><h2>Скидка 5% на комплект</h2><p>Введите TRAIL5 в корзине.</p><Link className="btn cta" to="/catalog">Открыть каталог</Link></section>
  </>;
}
export function About() {
  return <><h1>О прокате</h1><div className="row g-4 align-items-center my-2"><div className="col-md-6"><img className="product-photo" src="images/trail.jpg" alt="Туристы на горной тропе"/></div><div className="col-md-6"><p className="lead">Подбираем комплект под маршрут, погоду и число участников.</p><p>Проверяем крепления, швы и комплектность после каждого возврата. На выдаче покажем, как собрать палатку и настроить рюкзак.</p><Link to="/catalog" className="btn cta">Подобрать комплект</Link></div></div></>;
}
function RentalForm({shop}) {
  const order = Boolean(shop);
  const [delivery,setDelivery] = useState('pickup');
  const [errors,setErrors] = useState({});
  const [status,setStatus] = useState('');
  const showAddress = delivery==='delivery';
  const fields = order ? [['name','Имя','text'],['phone','Телефон','tel'],['email','Электронная почта','email'],['date','Дата получения','date'],...(showAddress?[['address','Адрес доставки','text']]:[])] : [['name','Имя','text'],['email','Электронная почта','email']];
  function submit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const problems = validate(form);
    setErrors(problems);
    const first = Object.keys(problems)[0];
    if (first) { form.elements[first].focus();setStatus('Проверьте поля формы.');return; }
    if (order && !Object.keys(shop.cart).length) {setStatus('Добавьте снаряжение в корзину.');return;}
    const data = Object.fromEntries(new FormData(form));
    save(order?'last-booking':'last-message',order?{...data,cart:shop.cart,promo:shop.promo}:data);
    if (order) shop.clearOrder();
    form.reset();
    setDelivery('pickup');
    setStatus('Учебная заявка сохранена в этом браузере.');
  }
  return <form className="panel" onSubmit={submit} noValidate>
    {order&&<label className="form-label w-100">Получение <select name="delivery" className="form-select" value={delivery} onChange={e=>setDelivery(e.target.value)}><option value="pickup">Самовывоз</option><option value="delivery">Доставка</option></select></label>}
    {fields.map(([name,label,type])=><label key={name} className="form-label w-100">{label}<input className="form-control" required name={name} type={type} min={type==='date'?today():undefined} aria-invalid={Boolean(errors[name])} aria-describedby={'error-'+name}/><small id={'error-'+name} className="help-error">{errors[name]}</small></label>)}
    <label className="form-label w-100">{order?'Комментарий':'Сообщение'} <textarea className="form-control" name="message" required={!order} aria-invalid={Boolean(errors.message)} aria-describedby="error-message"/><small id="error-message" className="help-error">{errors.message}</small></label>
    {order&&<p className="fw-bold">Итого: {money(shop.totals(showAddress).total)}</p>}
    <button className="btn cta">Сохранить заявку</button><p role="status" className="mt-3 mb-0">{status}</p>
  </form>;
}
export function Order({shop}) {
  return <><h1>Бронирование</h1><p>Учебная заявка сохранится в этом браузере.</p><RentalForm shop={shop}/></>;
}
export function Cart({shop}) {
  const [input,setInput] = useState(shop.promo);
  const [status,setStatus] = useState('');
  const total = shop.totals(true);
  const items = Object.entries(shop.cart).filter(([id])=>shop.find(id));
  return <><h1>Корзина</h1><section className="panel">{items.length===0?<><p>Корзина пока пуста.</p><Link className="btn cta" to="/catalog">В каталог</Link></>:<>
    {items.map(([id,length])=>{const p=shop.find(id);return <div className="d-flex flex-wrap align-items-center gap-3 py-2 border-bottom" key={id}><Link to={'/product/'+id}>{p.title}</Link><label>Суток <input className="form-control" type="number" min="1" max="30" value={length} onChange={e=>shop.setLength(id,days(e.target.value))}/></label><strong>{money(p.price*length)}</strong><button className="btn ghost" onClick={()=>shop.remove(id)}>Удалить</button></div>;})}
    <form className="mt-3" onSubmit={e=>{e.preventDefault();const code=input.trim().toUpperCase();shop.setPromo(code);setStatus(code==='TRAIL5'?'Промокод применён.':code?'Промокод не найден.':'Промокод удалён.');}}><label>Промокод <input className="form-control" value={input} onChange={e=>setInput(e.target.value)} placeholder="TRAIL5"/></label><button className="btn ghost ms-2">Применить</button><p role="status">{status}</p></form>
    <p>{total.remaining?'До бесплатной доставки '+money(total.remaining):'Доставка бесплатна.'}</p><progress className="w-100" aria-label="Порог бесплатной доставки" max="4500" value={Math.min(total.subtotal,4500)}/><p>Аренда {money(total.subtotal)} · Скидка {money(total.discount)} · Доставка {money(total.shipping)}</p><p><strong>Итого с доставкой {money(total.total)}</strong></p><Link className="btn cta" to="/order">Забронировать</Link>
  </>}</section></>;
}
export function Contacts() {
  return <><h1>Контакты</h1><div className="row g-4 my-2"><section className="col-md-6"><div className="panel h-100"><h2>Пункт выдачи</h2><p>Москва, ул. Лётная, 11 <span className="muted">(демонстрационный адрес)</span></p><p>Ежедневно с 10:00 до 20:00</p><dl><dt>Телефоны</dt><dd><a href="tel:+79851125131">+7 (985) 112-51-31</a><br /><a href="tel:+74951125143">+7 (495) 112-51-43</a></dd><dt>Электронная почта</dt><dd><a href="mailto:eremeev.serhio@gmail.com">eremeev.serhio@gmail.com</a></dd></dl></div></section><section className="col-md-6"><h2>Обратная связь</h2><RentalForm/></section></div><section className="section pt-3" aria-labelledby="map-title"><h2 id="map-title">Как добраться</h2><iframe className="contact-map" src="https://yandex.ru/map-widget/v1/?mode=search&amp;text=%D0%9C%D0%BE%D1%81%D0%BA%D0%B2%D0%B0%2C%20%D0%9B%D1%91%D1%82%D0%BD%D0%B0%D1%8F%20%D1%83%D0%BB%D0%B8%D1%86%D0%B0%2C%2011" title="Яндекс Карты — Москва, Лётная улица, 11" width="720" height="360" loading="lazy" allowFullScreen></iframe></section><section className="section"><h2>Частые вопросы</h2>{questions.map(([q,a])=><details key={q} className="panel mb-2"><summary className="fw-bold">{q}</summary><p className="mt-2 mb-0">{a}</p></details>)}</section></>;
}
export function Reviews({shop}) {
  const initial = {product:shop.products[0]?.id ?? '',rating:'5',name:'',text:''};
  const [draft,setDraft] = useState(initial);
  const [step,setStep] = useState(0);
  const [status,setStatus] = useState('');
  const update = e=>setDraft({...draft,[e.target.name]:e.target.value});
  function advance(e) {
    e.preventDefault();
    if (Object.keys(validate(e.currentTarget)).length) {setStatus('Заполните поля.');return;}
    if (step<2) {setStatus('');setStep(step+1);return;}
    shop.addReview(draft);setDraft(initial);setStep(0);setStatus('Отзыв сохранён в этом браузере.');
  }
  return <><h1>Отзывы</h1><p className="muted">Примеры отзывов и ваши записи в этом браузере.</p><Carousel/><div className="my-3">{shop.reviews.map((r,i)=><article key={i} className="panel mb-2"><h2 className="h5">{r.name} · {r.rating}/5</h2><p className="mb-0">{r.text}</p></article>)}</div><form className="panel" onSubmit={advance} noValidate><h2 className="h4">Отзыв · шаг {step+1} из 3</h2>{step===0&&<><label className="form-label w-100">Снаряжение <select className="form-select" name="product" required value={draft.product} onChange={update}>{shop.products.map(p=><option key={p.id} value={p.id}>{p.title}</option>)}</select></label><label className="form-label w-100">Оценка <select className="form-select" name="rating" value={draft.rating} onChange={update}>{[5,4,3,2,1].map(n=><option key={n}>{n}</option>)}</select></label></>}{step===1&&<><label className="form-label w-100">Имя <input className="form-control" name="name" required value={draft.name} onChange={update}/></label><label className="form-label w-100">Отзыв <textarea className="form-control" required name="text" value={draft.text} onChange={update}/></label></>}{step===2&&<><p>{shop.find(draft.product)?.title} · {draft.rating}/5</p><p>{draft.name}</p><p>{draft.text}</p></>}{step>0&&<button type="button" className="btn ghost me-2" onClick={()=>setStep(step-1)}>Назад</button>}<button className="btn cta">{step===2?'Опубликовать':'Далее'}</button><p role="status" className="mt-2 mb-0">{status}</p></form></>;
}
