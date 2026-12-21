import React, {useEffect,useRef,useState} from 'react';
import {Link,useParams} from 'react-router-dom';
import {categories,money,days,filter} from './model.js';

export function Dialog({title,close,children}) {
  const ref = useRef(null);
  useEffect(()=>{ref.current.showModal();},[]);
  return <dialog ref={ref} onClose={close} onCancel={close}><h2>{title}</h2>{children}<button className="btn ghost mt-3" onClick={close}>Закрыть</button></dialog>;
}
export function Card({p,shop}) {
  const favorite = shop?.favorites.includes(p.id);
  return <article className="card gear-card">
    <div className="gear-card__cover"><img className="gear-card__image" src={'images/'+p.image+'.jpg'} alt="" loading="lazy"/>{p.badge&&<span className="badge gear-card__badge">{p.badge}</span>}</div>
    <div className="gear-card__body">
      <p className="tag muted mb-2">{p.category}</p><h3><Link to={'/product/'+p.id}>{p.title}</Link></h3><p className="muted">{p.spec}</p><p className="fw-bold mt-auto">{money(p.price)} / сутки</p>
      <div className="d-flex flex-wrap gap-2"><Link className="btn cta" to={'/product/'+p.id}>Подробнее <span className="gear-card__icon">↗</span></Link>
      {shop&&<><button className="btn ghost" onClick={()=>shop.preview(p)}>Быстрый просмотр</button><button className="btn ghost" aria-label={'Избранное: '+p.title} aria-pressed={favorite} onClick={()=>shop.toggleFavorite(p.id)}>{favorite?'♥':'♡'}</button></>}</div>
      {shop&&<label className="mt-2"><input type="checkbox" checked={shop.compared.includes(p.id)} onChange={()=>shop.toggleCompare(p.id)}/> Сравнить</label>}
    </div>
  </article>;
}
const defaults = {query:'',category:'',limit:'1000',sort:'low',favoritesOnly:false};
export function Catalog({shop}) {
  const [settings,setSettings] = useState(defaults);
  const [modal,setModal] = useState('');
  const change = e => {
    const {name,value,type,checked} = e.target;
    setSettings({...settings,[name]:type==='checkbox'?checked:value});
  };
  const items = filter(shop.products,settings,shop.favorites);
  const compared = shop.compared.map(shop.find).filter(Boolean);
  const recent = shop.recent.map(shop.find).filter(Boolean);
  return <>
    <h1>Каталог снаряжения</h1><p className="muted">Цены указаны за сутки аренды.</p>
    <button className="btn ghost mb-3" onClick={()=>setModal('info')}>Как проходит аренда</button>
    <form className="filters" onSubmit={e=>e.preventDefault()}>
      <div className="filters__row">
        <label>Поиск <input name="query" className="form-control" placeholder="Палатка" value={settings.query} onChange={change}/></label>
        <label>Раздел <select name="category" className="form-select" value={settings.category} onChange={change}><option value="">Все</option>{categories.map(c=><option key={c}>{c}</option>)}</select></label>
        <label>Цена до <select name="limit" className="form-select" value={settings.limit} onChange={change}><option value="1000">1 000 ₽</option><option value="600">600 ₽</option><option value="350">350 ₽</option></select></label>
        <label>Сортировка <select name="sort" className="form-select" value={settings.sort} onChange={change}><option value="low">Сначала дешевле</option><option value="high">Сначала дороже</option><option value="name">По названию</option></select></label>
      </div>
      <div className="d-flex flex-wrap gap-3 align-items-center mt-2"><label><input type="checkbox" name="favoritesOnly" checked={settings.favoritesOnly} onChange={change}/> Только избранное</label><button type="button" className="btn btn-sm ghost" onClick={()=>setSettings(defaults)}>Сбросить</button><button type="button" className="btn btn-sm ghost" onClick={()=>setModal('compare')}>Сравнить ({compared.length})</button></div>
    </form>
    <p role="status">{shop.notice|| (items.length?'Найдено: '+items.length:'Совпадений нет. Измените фильтры или запрос.')}</p>
    <div className="gear-grid">{items.map(p=><Card key={p.id} p={p} shop={shop}/>)}</div>
    {recent.length>0&&<section className="section"><h2>Недавно смотрели</h2><div className="d-flex flex-wrap gap-2">{recent.map(p=><Link key={p.id} className="btn ghost" to={'/product/'+p.id}>{p.title}</Link>)}</div></section>}
    {modal==='info'&&<Dialog title="Как проходит аренда" close={()=>setModal('')}><p>Выберите комплект и срок, заполните заявку и заберите вещи в пункте выдачи.</p></Dialog>}
    {modal==='compare'&&<Dialog title="Сравнение снаряжения" close={()=>setModal('')}>{compared.length<2?<p>Выберите две или три позиции.</p>:<div className="table-responsive"><table className="table"><thead><tr><th>Параметр</th>{compared.map(p=><th key={p.id}>{p.title}</th>)}</tr></thead><tbody>{[['Цена за сутки',p=>money(p.price)],['Характеристики',p=>p.spec],['Описание',p=>p.description]].map(([label,value])=><tr key={label}><th scope="row">{label}</th>{compared.map(p=><td key={p.id}>{value(p)}</td>)}</tr>)}</tbody></table></div>}</Dialog>}
  </>;
}
export function ProductPage({shop}) {
  const {id} = useParams();
  const p = shop.find(id);
  const [units,setUnits] = useState(1);
  const [tab,setTab] = useState(0);
  const [status,setStatus] = useState('');
  const {view} = shop;
  useEffect(()=>{if(p)view(p.id);setUnits(1);setTab(0);setStatus('');},[id,p,view]);
  if (!p) return <><h1>Снаряжение не найдено</h1><Link to="/catalog">В каталог</Link></>;
  const tabs = [['Описание',p.description],['Характеристики',p.spec],['Получение','Самовывоз или доставка. Комплектность проверяется при выдаче.']];
  return <div className="row g-4"><div className="col-md-6"><img className="product-photo" src={'images/'+p.image+'.jpg'} alt=""/></div><div className="col-md-6"><p className="tag muted">{p.category}</p><h1>{p.title}</h1><p className="lead">{money(p.price)} / сутки</p><div className="nav nav-pills my-3 gap-2">{tabs.map(([label],index)=><button type="button" key={label} className={'nav-link '+(index===tab?'active':'')} aria-pressed={index===tab} onClick={()=>setTab(index)}>{label}</button>)}</div><p>{tabs[tab][1]}</p>
    <form className="panel" onSubmit={e=>{e.preventDefault();shop.add(id,days(units));setStatus('Срок аренды обновлён в корзине.');}}><label className="form-label w-100">Срок, суток <input className="form-control" type="number" min="1" max="30" required value={units} onChange={e=>setUnits(e.target.value)}/></label><output className="d-block fw-bold mb-3">{money(p.price*days(units))}</output><button className="btn cta me-2">Добавить в корзину</button><Link className="btn ghost" to="/cart">Открыть корзину</Link><p className="mt-2 mb-0" role="status">{status}</p></form></div></div>;
}
