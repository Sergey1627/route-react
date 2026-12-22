import React,{useCallback,useEffect,useMemo,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {HashRouter,Link,NavLink,Route,Routes,useLocation} from 'react-router-dom';
import {Catalog,Dialog,ProductPage} from './Catalog.jsx';
import {About,Cart,Contacts,Home,Order,Reviews} from './Pages.jsx';
import {days,money,read,save,totals} from './model.js';

function useStored(key,fallback) {
  const [value,setValue] = useState(()=>read(key,fallback));
  useEffect(()=>save(key,value),[key,value]);
  return [value,setValue];
}
const navigation = [['/','Главная'],['/catalog','Каталог'],['/about','О прокате'],['/contacts','Контакты'],['/cart','Корзина']];
const names = Object.fromEntries([...navigation,['/order','Бронирование'],['/reviews','Отзывы']]);
function Brand({className}) {
  return <Link to="/" className={className}><img className="brand__mark" src="./brand.svg" alt="" width="40" height="40"/>Точка маршрута</Link>;
}
function ThemePicker({theme,onChange}) {
  return <div className="theme-picker" role="group" aria-label="Оформление сайта">
    <button type="button" aria-pressed={theme==='light'} onClick={()=>onChange('light')}>Светлая</button>
    <button type="button" aria-pressed={theme==='dark'} onClick={()=>onChange('dark')}>Тёмная</button>
  </div>;
}
function App() {
  const location = useLocation();
  const [products,setProducts] = useState([]);
  const [loading,setLoading] = useState(true);
  const [failure,setFailure] = useState(false);
  const [theme,setTheme] = useStored('theme','light');
  const [favorites,setFavorites] = useStored('favorites',[]);
  const [compared,setCompared] = useStored('compared',[]);
  const [recent,setRecent] = useStored('recent',[]);
  const [cart,setCart] = useStored('cart',{});
  const [promo,setPromo] = useStored('promo','');
  const [reviews,setReviews] = useStored('reviews',[]);
  const [preview,setPreview] = useState(null);
  const [notice,setNotice] = useState('');
  const [menu,setMenu] = useState(false);
  const [top,setTop] = useState(false);
  useEffect(()=>{
    const controller = new AbortController();
    fetch(import.meta.env.BASE_URL+'products.json',{signal:controller.signal})
      .then(response=>{if(!response.ok)throw Error('Каталог недоступен');return response.json();})
      .then(data=>{if(!Array.isArray(data))throw Error('Неверный формат каталога');setProducts(data);setLoading(false);})
      .catch(error=>{if(error.name!=='AbortError'){setFailure(true);setLoading(false);}});
    return ()=>controller.abort();
  },[]);
  useEffect(()=>{
    document.documentElement.dataset.bsTheme=theme==='light'?'light':'dark';
    document.documentElement.dataset.routeTheme=theme;
  },[theme]);
  useEffect(()=>{
    const onScroll=()=>setTop(window.scrollY>450);
    window.addEventListener('scroll',onScroll,{passive:true});
    return ()=>window.removeEventListener('scroll',onScroll);
  },[]);
  const byId = useMemo(()=>new Map(products.map(p=>[p.id,p])),[products]);
  const find = useCallback(id=>byId.get(id),[byId]);
  const title = names[location.pathname] ?? (location.pathname.startsWith('/product/')?find(location.pathname.split('/')[2])?.title ?? 'Снаряжение':'Страница не найдена');
  useEffect(()=>{
    document.title=title+' — Точка маршрута';
  },[title]);
  useEffect(()=>{
    window.scrollTo(0,0);
    setMenu(false);
    setNotice('');
    setPreview(null);
    const observer = new IntersectionObserver(entries=>entries.forEach(entry=>{
      if (entry.isIntersecting){entry.target.classList.add('reveal-ready');observer.unobserve(entry.target);}
    }));
    document.querySelectorAll('[data-reveal]').forEach(element=>observer.observe(element));
    return ()=>observer.disconnect();
  },[location.pathname,loading]);
  const view = useCallback(id=>setRecent(current=>[id,...current.filter(item=>item!==id)].slice(0,3)),[setRecent]);
  const shop = {
    products,find,view,favorites,compared,recent,cart,promo,setPromo,reviews,notice,
    toggleFavorite:id=>setFavorites(current=>current.includes(id)?current.filter(item=>item!==id):[...current,id]),
    toggleCompare:id=>{
      if (!compared.includes(id)&&compared.length>=3) {setNotice('Для сравнения можно выбрать до трёх позиций.');return;}
      setNotice('');
      setCompared(current=>current.includes(id)?current.filter(item=>item!==id):[...current,id]);
    },
    preview:p=>{view(p.id);setPreview(p);},
    add:(id,length)=>setCart(current=>({...current,[id]:days((current[id]||0)+length)})),
    setLength:(id,length)=>setCart(current=>({...current,[id]:length})),
    remove:id=>setCart(current=>Object.fromEntries(Object.entries(current).filter(([item])=>item!==id))),
    clearOrder:()=>{setCart({});setPromo('');},
    totals:delivery=>totals(cart,promo,delivery),
    addReview:review=>setReviews(current=>[review,...current])
  };
  return <>
    <a className="visually-hidden-focusable" href="#main" onClick={e=>{e.preventDefault();document.getElementById('main').focus();}}>К содержимому</a>
    <header className="header sticky-top"><nav className="navbar navbar-expand-lg container" aria-label="Основное меню"><Brand className="navbar-brand brand"/><ThemePicker theme={theme} onChange={setTheme}/><button type="button" className="navbar-toggler" aria-label="Меню" aria-expanded={menu} aria-controls="links" onClick={()=>setMenu(!menu)}><span className="navbar-toggler-icon"/></button><div id="links" className={'navbar-collapse justify-content-end collapse '+(menu?'show':'')}><div className="navbar-nav">{navigation.map(([to,label])=><NavLink key={to} className="nav-link" to={to} end>{label}</NavLink>)}</div></div></nav></header>
    <main id="main" tabIndex={-1} className="container py-4">{location.pathname!=='/'&&<nav aria-label="Хлебные крошки"><ol className="breadcrumb"><li className="breadcrumb-item"><Link to="/">Главная</Link></li><li className="breadcrumb-item active" aria-current="page">{title}</li></ol></nav>}
      {loading?<p role="status">Загружаем каталог…</p>:failure?<p className="alert alert-danger" role="alert">Каталог не загрузился. Обновите страницу, чтобы повторить запрос.</p>:<Routes>
        <Route path="/" element={<Home shop={shop}/>}/><Route path="/catalog" element={<Catalog shop={shop}/>}/><Route path="/product/:id" element={<ProductPage shop={shop}/>}/><Route path="/cart" element={<Cart shop={shop}/>}/><Route path="/order" element={<Order shop={shop}/>}/><Route path="/about" element={<About/>}/><Route path="/contacts" element={<Contacts/>}/><Route path="/reviews" element={<Reviews shop={shop}/>}/>
        <Route path="*" element={<><h1>Страница не найдена</h1><Link to="/catalog" className="btn cta">В каталог</Link></>}/>
      </Routes>}
    </main>
    <footer className="site-footer py-4">
      <div className="container site-footer__layout">
        <button type="button" className="btn ghost site-footer__olive" aria-pressed={theme==='olive'} onClick={()=>setTheme('olive')}>Болотный</button>
        <div className="site-footer__identity">
          <Brand className="footer-brand brand"/>
          <div className="site-footer__credits"><p>Еремеев Сергей Андреевич</p><p className="muted">© Все права защищены</p></div>
        </div>
        <nav aria-label="Навигация в подвале">
          <ul className="site-footer__links">
            <li><Link to="/catalog">Каталог</Link></li>
            <li><Link to="/about">О прокате</Link></li>
            <li><Link to="/cart">Корзина</Link></li>
          </ul>
          <ThemePicker theme={theme} onChange={setTheme}/>
        </nav>
        <div className="site-footer__direct"><a href="tel:+79851125131">+7 (985) 112-51-31</a><a href="tel:+74951125143">+7 (495) 112-51-43</a><a href="mailto:eremeev.serhio@gmail.com">eremeev.serhio@gmail.com</a></div>
      </div>
    </footer>
    {top&&<button className="btn cta backtop" aria-label="Наверх" onClick={()=>window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}>↑</button>}
    {preview&&<Dialog title={preview.title} close={()=>setPreview(null)}><img src={'images/'+preview.image+'.jpg'} className="product-photo" alt=""/><p className="mt-3">{preview.description}</p><p>{money(preview.price)} / сутки</p><Link className="btn cta me-2" to={'/product/'+preview.id} onClick={()=>setPreview(null)}>Подробнее</Link></Dialog>}
  </>;
}
createRoot(document.getElementById('root')).render(<HashRouter><App/></HashRouter>);
