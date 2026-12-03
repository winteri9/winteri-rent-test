import { games, platforms, terms, findGame } from './data.js';

const $ = (selector, root = document) => root.querySelector(selector);
const main = $('#content');
const dialog = $('#dialog');
const toast = $('#toast');
const genres = [...new Set(games.map(game => game.genre))];
const day = 86_400_000;
const sessionKey = 'winteri-rent-demo-v1';
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const motionEase = 'cubic-bezier(.2,.72,.24,1)';

function readSession() {
  try {
    return JSON.parse(sessionStorage.getItem(sessionKey)) ?? { signedIn: false, cart: [], orders: [] };
  } catch {
    return { signedIn: false, cart: [], orders: [] };
  }
}
const state = readSession();
let route, detail, pendingSignIn, toastTimer, dialogTrigger, routeNotice;

function save() {
  try { sessionStorage.setItem(sessionKey, JSON.stringify(state)); } catch {}
}
const money = amount => new Intl.NumberFormat('ru-RU').format(amount) + ' ₽';
const quote = (game, days) => game.price + (days === 3 ? 100 * Math.round(game.price / 63) : days === 7 ? 100 * Math.round(game.price / 17.5) : 0);
const total = () => state.cart.reduce((sum, item) => sum + quote(findGame(item.id), item.days), 0);
const date = value => new Intl.DateTimeFormat('ru-RU', { dateStyle: 'medium' }).format(value);
const term = value => new Intl.PluralRules('ru').select(value) === 'one' ? value+' день' : new Intl.PluralRules('ru').select(value) === 'few' ? value+' дня' : value+' дней';
const escape = text => String(text).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch]);
const normalize = value => value.toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const svgPaths = {
  search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  cart:'<path d="M2 3h3l2.5 12h11l3-9H6"/><circle cx="9" cy="21" r="1"/><circle cx="18" cy="21" r="1"/>',
  user:'<circle cx="12" cy="8" r="3.5"/><path d="M4.5 21v-2a4 4 0 0 1 4-4h7a4 4 0 0 1 4 4v2z"/>',
  arrow:'<path d="M3 12h17m-6-6 6 6-6 6"/>', chevron:'<path d="m9 6 6 6-6 6"/>', down:'<path d="m6 9 6 6 6-6"/>',
  back:'<path d="M21 12H4m6-6-6 6 6 6"/>', play:'<circle cx="12" cy="12" r="9"/><path d="m10 8 6 4-6 4z"/>',
  bolt:'<path d="m13 2-9 12h7l-1 8 10-13h-7z"/>',
  shield:'<path d="M12 22c4-2 8-5.5 8-10V5l-8-3-8 3v7c0 4.5 4 8 8 10Z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
  headset:'<path d="M3 14v-3a9 9 0 0 1 18 0v7a3 3 0 0 1-3 3h-3M3 13h4v6H5a2 2 0 0 1-2-2zm18 0h-4v6h2a2 2 0 0 0 2-2z"/>',
  gamepad:'<path d="M6.5 7h11a4 4 0 0 1 4 3.2l1.2 6a2.5 2.5 0 0 1-4.1 2.3L15.5 16h-7l-3.1 2.5a2.5 2.5 0 0 1-4.1-2.3l1.2-6a4 4 0 0 1 4-3.2Z"/><path d="M7.5 10v5M5 12.5h5m5 0h.01m3-2h.01"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>', menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>', check:'<path d="m4 12 5 5L20 6"/>',
  bag:'<path d="M4 7h16l-1 14H5zM9 10V6a3 3 0 0 1 6 0v4"/>',
  doc:'<path d="M6 3h9l4 4v14H5V3h1zm8 0v5h5M8 12h8m-8 4h8"/>',
  exit:'<path d="M11 3H4v18h7m3-14 5 5-5 5m5-5H9"/>',
  more:'<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  external:'<path d="M14 4h6v6m0-6-9 9m7 1v6H4V6h6"/>'
};

function icon(name, classes = '') {
  return `<svg class="icon ${classes}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${svgPaths[name]}</svg>`;
}
function brandIcon(name) {
  return name === 'all' ? icon('grid') : `<svg class="icon brand-icon" aria-hidden="true"><use href="assets/brands.svg#${name}"></use></svg>`;
}
const homeUrl = '#/';
const catalogUrl = platform => Object.hasOwn(platforms,platform) && platform !== 'all' ? '#/catalog?platform='+platform : '#/catalog';
const gameUrl = (id, params) => '#/game/'+id+(params ? '?'+new URLSearchParams(params) : '');
const navigate = url => { if (location.hash === url) render(true); else location.hash = url; };
const button = (text, href, graphic = '', primary = false) => `<a class="button ${primary ? 'primary' : 'glass'}" href="${href}">${text}${graphic && icon(graphic)}</a>`;
const logo = `<a class="logo" href="#/" aria-label="Winteri Rent Test, главная"><img src="assets/favicon.svg" width="37" height="37" alt="">Winteri Rent Test</a>`;

function header() {
  const links = [['home','Главная','#/'],['catalog','Каталог','#/catalog'],['guide','Как это работает','#/guide'],['support','Поддержка','#/support']];
  const navLink = ([key,label,href]) => `<a class="nav-link" href="${href}" ${route.page === key ? 'aria-current="page"' : ''}>${label}</a>`;
  const platformLinks = Object.entries(platforms).map(([id,p]) => `<a href="${catalogUrl(id)}">${brandIcon(id)}${p.name}</a>`).join('');
  $('#site-header').innerHTML = `<div class="shell header-layout">
    ${logo}
    <nav class="main-nav" aria-label="Основное меню">
      ${links.slice(0,2).map(navLink).join('')}
      <details class="nav-dropdown"><summary class="nav-link">Платформы ${icon('down')}</summary><div class="dropdown glass">${platformLinks}</div></details>
      ${links.slice(2).map(navLink).join('')}
    </nav>
    <div class="header-actions">
      <a class="icon-button glass desktop-search" href="#/catalog?focus=search" aria-label="Поиск игр">${icon('search')}</a>
      <a class="icon-button glass cart-link" href="#/cart" aria-label="Корзина${state.cart.length ? ', позиций: '+state.cart.length : ''}">${icon('cart')}${state.cart.length ? `<span class="cart-count">${state.cart.length}</span>` : ''}</a>
      ${state.signedIn ? `<a class="button glass account-link" href="#/profile" aria-label="Тестовый профиль">${icon('user')}<span>Тестовый профиль</span></a>` : `<button class="button glass account-link" data-action="login" aria-label="Войти">${icon('user')}<span>Войти</span></button>`}
      <details class="mobile-nav"><summary class="icon-button glass" aria-label="Открыть меню">${icon('menu')}</summary><nav class="dropdown glass" aria-label="Мобильное меню">${links.map(navLink).join('')}<a href="#/catalog?focus=search">${icon('search')}Поиск игр</a></nav></details>
    </div>
  </div>`;
}

function footer() {
  $('#site-footer').innerHTML = `<div class="shell footer-layout"><div>${logo}<p>Демонстрация сервиса аренды игровых аккаунтов.</p></div><nav aria-label="Информация"><a href="#/guide">Как это работает</a><a href="#/support">Поддержка</a><a href="#/about">О деморежиме</a></nav></div>`;
}
function setTheme(platform = 'all') {
  document.documentElement.dataset.platform = platform;
  document.documentElement.style.setProperty('--platform-light', platforms[platform].color);
}
function platformBar(selected, action, includeAll = true) {
  return `<div class="platform-bar" aria-label="Платформа">${Object.entries(platforms).filter(([id]) => includeAll || id !== 'all').map(([id,p]) => `<button class="platform glass" style="--tile:${p.color}" type="button" data-action="${action}" data-value="${id}" aria-pressed="${selected === id}">${brandIcon(id)}<span>${p.name}</span></button>`).join('')}${includeAll ? '' : `<a class="platform glass more-platform" href="#/catalog">${icon('more')}<span>Все</span></a>`}</div>`;
}
function select(label, field, options, value) {
  return `<label class="select glass"><span class="sr-only">${label}</span><select data-filter="${field}" aria-label="${label}">${options.map(([id,text])=>`<option value="${id}" ${String(id) === String(value) ? 'selected' : ''}>${text}</option>`).join('')}</select>${icon('down')}</label>`;
}
function filters() {
  return [
    select('Жанр','genre',[['all','Жанр: любой'],...genres.map(g=>[g,g])],route.filters.genre),
    select('Срок аренды','days',[['all','Срок аренды: любой'],...Object.entries(terms)],route.filters.days),
    select('Сортировка','sort',[['popular','По популярности'],['price-up','Сначала дешевле'],['price-down','Сначала дороже'],['new','Сначала новые'],['alphabet','По названию']],route.filters.sort)
  ].join('');
}
function gameCard(game, index) {
  return `<a class="game-card" href="${gameUrl(game.id,game.platforms.includes(route.filters.platform) ? {platform:route.filters.platform} : null)}" data-game="${game.id}"><div class="card-image"><img src="${game.cover}" width="460" height="215" alt="" ${index > 9 ? 'loading="lazy"' : ''} decoding="async"></div><div class="card-caption"><div><h3>${game.title}</h3><span>от ${money(game.price)}</span></div><span class="card-arrow">${icon('arrow')}</span></div></a>`;
}
function results() {
  const { platform, genre, days, sort, search } = route.filters;
  const query = normalize(search);
  const items = games.filter(g => (platform === 'all' || g.platforms.includes(platform)) &&
    (genre === 'all' || g.genre === genre) && (days === 'all' || g.days.includes(Number(days))) &&
    (!query || normalize(g.title+' '+g.aliases).includes(query)));
  const comparators = { 'price-up':(a,b)=>a.price-b.price, 'price-down':(a,b)=>b.price-a.price, new:(a,b)=>b.year-a.year, alphabet:(a,b)=>a.title.localeCompare(b.title,'ru') };
  if (comparators[sort]) items.sort(comparators[sort]);
  return items;
}
function paintResults(animate = false) {
  const list = results();
  const catalog = route.page === 'catalog';
  const mount = $(catalog ? '#results' : '#popular');
  const previous = animate && !reducedMotion.matches ? new Map(
    [...mount.querySelectorAll('.game-card')].map(card => [card.dataset.game, card.getBoundingClientRect()])
  ) : null;
  mount.classList.toggle('as-list', catalog && route.filters.view === 'list');
  mount.innerHTML = list.length ? list.slice(0,catalog ? list.length : 5).map(gameCard).join('') : `<div class="empty glass">${icon('search')}<h3>Игры не найдены</h3><p>Попробуйте другое название или измените фильтры.</p><button class="button glass" data-action="reset">Сбросить фильтры</button></div>`;
  mount.querySelectorAll('img').forEach(image => {
    image.addEventListener('error', () => image.classList.add('missing-image'), {once:true});
    if (image.complete && !image.naturalWidth) image.classList.add('missing-image');
  });
  const resultLabel = $('#result-count');
  if (resultLabel) resultLabel.textContent = catalog ? 'Найдено: '+list.length : 'Игр в подборке: '+Math.min(list.length,5);
  const hint = $('#sort-hint');
  if (hint) hint.hidden = route.filters.sort !== 'popular';
  if (previous) {
    const cards = [...mount.querySelectorAll('.game-card')];
    const positions = cards.map(card => card.getBoundingClientRect());
    cards.forEach((card, index) => {
      const old = previous.get(card.dataset.game);
      const {x,y} = positions[index];
      const first = old ? {translate: `${old.x-x}px ${old.y-y}px`} : {translate:'0 9px',opacity:.25};
      card.animate([first,{translate:'0 0',opacity:1}], {duration:320,delay:old ? 0 : Math.min(index,5)*23,easing:motionEase,fill:'backwards'});
    });
  }
}

function glassHero() {
  const tiles = ['steam','epic','xbox','playstation','rockstar'];
  return `<div class="hero-art">
    <div class="hero-ribbon" aria-hidden="true"></div><div class="hero-floor" aria-hidden="true"></div>
    <div class="glass-deck" role="group" aria-label="Выбор платформы в витрине">
      ${tiles.map(id=>`<button class="deck-slot ${id}" type="button" data-action="filter-platform" data-value="${id}" aria-label="${platforms[id].name}" aria-pressed="${route.filters.platform===id}" style="--tone:${platforms[id].color}">
        <span class="deck-reflection" aria-hidden="true">${brandIcon(id)}</span><span class="deck-card" aria-hidden="true"><span class="deck-glint"></span>${brandIcon(id)}</span>
      </button>`).join('')}
    </div>
  </div>`;
}
function home() {
  return `<section class="hero">
    <div class="hero-copy">
      <span class="eyebrow glass">${icon('gamepad')} Аренда игровых аккаунтов</span>
      <h1>Играй в топовые игры<br> <em>на выгодных условиях</em></h1>
      <p>Выбирай игры для Steam, Epic Games, Xbox, PlayStation и других платформ. Попробуй полный сценарий аренды в деморежиме.</p>
      <div class="hero-actions">${button('В каталог игр',catalogUrl(route.filters.platform),'arrow',true)}<a class="button glass" href="#/guide">${icon('play')}Как это работает</a></div>
    </div>
    ${glassHero()}
  </section>
  <div class="features">
    <div>${icon('bolt')}<span><strong>Быстрый старт</strong><small>Заказ за несколько шагов</small></span></div>
    <div>${icon('shield')}<span><strong>Тестовый профиль</strong><small>Вход без регистрации</small></span></div>
    <div>${icon('headset')}<span><strong>Помощь с арендой</strong><small><a href="#/support">Ответы на частые вопросы</a></small></span></div>
  </div>
  <section class="platform-section" aria-labelledby="platform-heading"><div class="section-head"><h2 id="platform-heading">Выберите платформу</h2><a class="soft-link" href="#/catalog">Все платформы ${icon('arrow')}</a></div>
  ${platformBar(route.filters.platform,'filter-platform',false)}</section>
  <section class="popular-section" aria-labelledby="popular-heading"><div class="section-head split"><div><h2 id="popular-heading">Популярные игры</h2><p class="minor" id="sort-hint">Редакционная подборка</p></div><div class="filter-group">${select('Платформа','platform',Object.entries(platforms).map(([id,p])=>[id,p.name]),route.filters.platform)}${filters()}</div></div>
  <span id="result-count" class="sr-only" role="status"></span><div id="popular" class="game-grid"></div>
  </section>`;
}
function catalog() {
  return `<section class="catalog">
    <div class="page-head catalog-head"><div><h1>Каталог игр</h1><p>Аренда игровых аккаунтов на популярных платформах</p></div><label class="search glass">${icon('search')}<input type="search" maxlength="100" placeholder="Поиск игр…" aria-label="Поиск игр" value="${escape(route.filters.search)}"></label></div>
    ${platformBar(route.filters.platform,'filter-platform')}
    <div class="catalog-controls"><div class="filter-group">${filters()}</div><div class="catalog-meta"><span id="result-count" role="status"></span><div class="view-switch glass"><button class="icon-button" data-action="view" data-value="grid" aria-label="Плитка" aria-pressed="${route.filters.view === 'grid'}">${icon('grid')}</button><button class="icon-button" data-action="view" data-value="list" aria-label="Список" aria-pressed="${route.filters.view === 'list'}">${icon('list')}</button></div></div></div>
    <p class="minor catalog-note" id="sort-hint">По популярности · редакционная подборка</p>
    <div id="results" class="game-grid"></div>
  </section>`;
}

function galleryMarkup(game) {
  return `<figure class="gallery"><img class="main-art" src="${game.pictures[detail.picture]}" alt="${game.title} — ${detail.picture ? 'изображение '+(detail.picture+1) : 'официальная обложка'}" width="920" height="520" draggable="false" ${game.pictures.length > 1 ? 'data-swipe' : ''}>
  ${game.pictures.length > 1 ? `<div class="gallery-nav"><button class="icon-button glass" data-action="gallery-prev" aria-label="Предыдущее изображение">${icon('back')}</button><div class="gallery-thumbs">${game.pictures.map((url,i)=>`<button type="button" data-action="picture" data-value="${i}" aria-label="Изображение ${i+1}" aria-pressed="${i === detail.picture}"><img src="${url}" width="138" height="80" alt="" loading="lazy"></button>`).join('')}</div><button class="icon-button glass" data-action="gallery-next" aria-label="Следующее изображение">${icon('arrow')}</button></div>` : ''}</figure>`;
}
function showPicture(index, direction = 0) {
  const game = route.game;
  if (index === detail.picture) return;
  detail.picture = index;
  const img = $('.main-art');
  const source = game.pictures[index];
  img.src = source;
  img.alt = game.title+' — '+(index ? 'изображение '+(index+1) : 'официальная обложка');
  main.querySelectorAll('[data-action="picture"]').forEach((thumb,i) => thumb.setAttribute('aria-pressed',String(i===index)));
  if (!reducedMotion.matches) img.decode().then(()=>{
    if (img.isConnected && img.getAttribute('src')===source) {
      img.animate([{opacity:.55,translate:`${direction*8}px 0`},{opacity:1,translate:'0 0'}],{duration:270,easing:motionEase});
    }
  }).catch(()=>{});
}
function stepPicture(direction) {
  const count = route.game.pictures.length;
  showPicture((detail.picture+direction+count)%count,direction);
}
function gamePage(game) {
  const source = game.steam ? 'https://store.steampowered.com/app/'+game.steam+'/' : game.official;
  const p = detail.platform;
  return `<div class="breadcrumbs"><a class="icon-button glass" href="${catalogUrl(route.params.get('platform'))}" aria-label="Назад в каталог">${icon('back')}</a><a href="${catalogUrl(route.params.get('platform'))}">Каталог</a>${icon('chevron')}<span>${game.title}</span></div>
  <section class="detail-grid">
    ${galleryMarkup(game)}
    <div class="game-info"><h1>${game.title}</h1>
    <div class="detail-platforms" aria-label="Платформа аренды">${game.platforms.map(id => `<button class="platform glass" data-action="detail-platform" data-value="${id}" aria-pressed="${p === id}" style="--tile:${platforms[id].color}">${brandIcon(id)}<span>${platforms[id].name}</span></button>`).join('')}</div>
    <p class="platform-edition" id="platform-edition"></p>
    <p>${game.description}</p><div class="game-facts"><span>${icon('gamepad')}${game.genre}</span><span>${icon('clock')}${game.year}</span></div>
    <a class="accent-link" href="${source}" target="_blank" rel="noopener noreferrer">Подробнее об игре ${icon('external')}</a></div>
    <aside class="glass rent-box">
      <h2>${detail.extension ? 'Продление аренды' : 'Аренда аккаунта'}</h2><p class="rent-price" id="rent-price" aria-live="polite">${detail.days === 1 ? 'от ' : ''}${money(quote(game,detail.days))}</p>
      <div class="rent-divider"></div><h3>Срок аренды</h3>
      <div class="term-grid">${game.days.map(n=>`<button class="glass term" data-action="term" data-value="${n}" aria-pressed="${detail.days===n}"><span>${terms[n]}</span><strong>${money(quote(game,n))}</strong></button>`).join('')}</div>
      <button class="button primary wide" data-action="add">${icon('cart')}В корзину</button>
      ${state.signedIn ? button('Личный кабинет','#/profile') : '<button class="button glass wide" data-action="login">Войти в профиль</button>'}
      <p class="minor">Демонстрационная цена</p>
    </aside>
  </section>`;
}
function platformEdition() {
  const game = route.game;
  const text = {
    steam:'ПК · Steam',epic:'ПК · Epic Games Store',rockstar:'ПК · Rockstar Games Launcher',ubisoft:'ПК · Ubisoft Connect',
    xbox: ['gta-vi','modern-warfare-4','arc-raiders','baldurs-gate-3','battlefield-6'].includes(game.id) ? 'Xbox Series X|S' : 'Xbox One / Series X|S',
    playstation: ['gta-vi','modern-warfare-4','forza-horizon-5','arc-raiders','baldurs-gate-3','battlefield-6'].includes(game.id) ? 'PlayStation 5' : ['god-of-war','red-dead-redemption-2'].includes(game.id) ? 'PlayStation 4 · совместимость с PS5' : 'PlayStation 4 / 5'
  };
  $('#platform-edition').textContent = text[detail.platform];
}

function pageHead(title, summary = '') {
  return `<div class="page-head"><h1>${title}</h1>${summary ? '<p>'+summary+'</p>' : ''}</div>`;
}
function empty(title, summary, graphic, action) {
  return `<div class="empty glass">${icon(graphic)}<h2>${title}</h2><p>${summary}</p>${action}</div>`;
}
function orderItem(item, line, editable) {
  const game = findGame(item.id);
  const href = gameUrl(game.id,{platform:item.platform});
  return `<div class="order-line glass"><a href="${href}" class="order-art" aria-label="${game.title}"><img src="${game.cover}" alt="" width="140" height="75"></a><div class="order-game"><a href="${href}"><strong>${game.title}</strong></a><span>${brandIcon(item.platform)}${platforms[item.platform].name}${item.extension ? ' · Продление' : ''}</span></div>
  ${editable ? `<label class="select glass"><select data-cart-line="${line}" aria-label="Срок аренды: ${game.title}">${game.days.map(n=>`<option value="${n}" ${n===item.days?'selected':''}>${terms[n]}</option>`).join('')}</select>${icon('down')}</label>` : `<span>${terms[item.days]}</span>`}
  <strong class="line-total">${money(quote(game,item.days))}</strong>${editable ? `<button class="icon-button glass" data-action="remove" data-value="${line}" aria-label="Удалить ${game.title}">${icon('close')}</button>` : ''}</div>`;
}
function cart(checkout = false) {
  if (!state.cart.length) return pageHead('Корзина')+empty('Корзина пуста','Выберите игру, платформу и срок аренды.','cart',button('В каталог игр','#/catalog','arrow',true));
  return pageHead(checkout ? 'Оформление заказа' : 'Корзина',checkout ? 'Проверьте игры и подтвердите демонстрационную аренду.' : 'Проверьте выбранные игры и срок аренды.')+`
  <div class="commerce-grid"><section aria-label="Состав заказа">${state.cart.map((item,i)=>orderItem(item,i,!checkout)).join('')}
  <a class="soft-link" href="${checkout ? '#/cart' : '#/catalog'}">${icon('back')}${checkout ? 'Вернуться в корзину' : 'Продолжить выбор'}</a></section>
  <aside class="glass summary"><h2>${checkout ? 'Подтверждение' : 'Ваш заказ'}</h2><p><span>Позиций в заказе</span><strong>${state.cart.length}</strong></p><p class="summary-total"><span>Итого</span><strong>${money(total())}</strong></p>
  ${checkout && !state.signedIn ? '<button class="button primary wide" data-action="login">Войти в тестовый профиль</button>' : `<button class="button primary wide" data-action="${checkout ? 'confirm' : 'checkout'}">${checkout ? 'Подтвердить демозаказ' : 'Оформить заказ'}${icon('arrow')}</button>`}
  <small>${checkout && !state.signedIn ? 'Тестовый профиль создаётся без персональных данных.' : 'Демо. Списаний и выдачи игровых аккаунтов нет.'}</small></aside></div>`;
}
function confirmation() {
  const latest = state.orders[0];
  return !latest || !state.signedIn ? profile() : pageHead('Заказ оформлен')+`<section class="glass completion"><div class="completion-check">${icon('check')}</div><h2>Демонстрационная аренда добавлена</h2><p>Заказ №${latest.number} на ${money(latest.amount)} появился в личном кабинете.</p>${button('Перейти в личный кабинет','#/profile','arrow',true)}${button('Продолжить выбор','#/catalog')}</section>`;
}
function profile() {
  if (!state.signedIn) return pageHead('Личный кабинет')+empty('Войдите в тестовый профиль','В кабинете появятся демонстрационные аренды и история заказов.','user','<button class="button primary" data-action="login">Войти в тестовый профиль</button>');
  const tab = ['orders','account'].includes(route.tab) ? route.tab : 'rentals';
  const rentals = state.orders.flatMap(order=>order.items).filter(item=>item.end > Date.now());
  const nav = [['rentals','gamepad','Аренды'],['orders','doc','Заказы'],['account','user','Профиль']];
  return pageHead('Личный кабинет','Управляйте арендой и заказами')+`<div class="profile-layout"><aside class="glass profile-nav" aria-label="Разделы кабинета">
  ${nav.map(([key,graphic,label])=>`<a href="#/profile/${key}" ${tab===key ? 'aria-current="page"' : ''}>${icon(graphic)}${label}</a>`).join('')}
  <button data-action="logout">${icon('exit')}Выйти из профиля</button></aside><div class="profile-content">
  ${tab === 'rentals' ? `<section><h2>Активные аренды</h2>${rentals.length ? rentals.map(rentalRow).join('') : empty('Пока нет активных аренд','Оформите заказ, чтобы проверить, как здесь появляется аренда.','gamepad',button('Перейти в каталог','#/catalog','arrow',true))}</section>` : ''}
  ${tab !== 'account' ? `<section><h2>История заказов</h2>${state.orders.length ? `<div class="glass history">${state.orders.map(historyRow).join('')}</div>` : '<div class="glass history-empty">Здесь появятся оформленные демозаказы.</div>'}</section>` : `<section><h2>Тестовый профиль</h2><div class="glass info-panel"><p>Для этого профиля не нужны имя, email или пароль. Данные демонстрации хранятся в текущей вкладке.</p><a class="accent-link" href="#/about">О деморежиме ${icon('arrow')}</a></div></section>`}
  </div></div>`;
}
function rentalRow(item) {
  const game = findGame(item.id);
  const href = gameUrl(game.id,{platform:item.platform,extend:item.key});
  return `<div class="glass rental-row"><a href="${gameUrl(game.id,{platform:item.platform})}" class="order-art" aria-label="${game.title}"><img src="${game.cover}" alt="" width="155" height="86"></a><div class="order-game"><strong>${game.title}</strong><span>${brandIcon(item.platform)}${platforms[item.platform].name}</span></div><div class="rental-time"><span>Осталось</span><strong>${term(Math.ceil((item.end-Date.now())/day))}</strong></div>${button('Продлить',href)}</div>`;
}
function historyRow(order) {
  return `<article class="history-row"><div><strong>Заказ №${order.number}</strong><span>${order.summary.map(item=>findGame(item.id).title).join(', ')}</span></div><span class="order-status">${icon('check')} Оформлен</span><time datetime="${new Date(order.at).toISOString()}">${date(order.at)}</time><strong>${money(order.amount)}</strong></article>`;
}
const faqs = [
  ['Как оформить демонстрационную аренду?','В каталоге откройте игру, выберите платформу и срок, затем добавьте игру в корзину. При оформлении войдите в тестовый профиль и подтвердите заказ. Аренда появится в кабинете.'],
  ['Нужны ли регистрация и банковская карта?','Вход создаёт тестовый профиль одним нажатием. Сайт не запрашивает имя, email, пароль или платёжные данные.'],
  ['Где найти данные для входа в игру?','В демонстрации игрового аккаунта и данных для входа нет. Кабинет показывает состояние аренды и историю тестовых заказов.'],
  ['Как продлить аренду?','В личном кабинете нажмите «Продлить», выберите срок и оформите новый демозаказ. Дни прибавятся к сроку активной аренды.'],
  ['Что произойдёт при выходе из профиля?','Тестовый профиль и его заказы сбросятся. Текущая корзина останется доступной до закрытия вкладки.'],
  ['Как формируется порядок популярных игр?','Редакционная подборка учитывает разные сигналы Steam, PlayStation и Xbox. Источники измеряют разные показатели и охватывают разные аудитории.']
];
function support() {
  return pageHead('Поддержка','Вопросы о каталоге, заказе и тестовом профиле')+
    `<div class="support-layout"><section class="faq" aria-label="Частые вопросы">${faqs.map(([question,answer],i)=>`<details class="glass" ${i===0 ? 'open' : ''}><summary>${question}${icon('down')}</summary><p>${answer}</p></details>`).join('')}</section><aside class="glass info-panel"><h2>Где посмотреть заказ</h2><p>Сроки аренды и список оформленных заказов находятся в личном кабинете.</p>${button('Личный кабинет','#/profile','arrow')}${button('Как это работает','#/guide')}</aside></div>`;
}
function guide() {
  const steps = [['search','Выберите игру','Найдите нужную игру в каталоге и откройте её страницу.'],['gamepad','Настройте аренду','Выберите платформу и срок, затем добавьте игру в корзину.'],['cart','Оформите демозаказ','Войдите в тестовый профиль и подтвердите заказ.'],['user','Проверьте кабинет','Откройте активные аренды и историю заказов.']];
  return pageHead('Как это работает','От выбора игры до демонстрационной аренды')+
    `<section class="guide-grid">${steps.map(([graphic,title,copy])=>`<article class="glass info-panel">${icon(graphic)}<h2>${title}</h2><p>${copy}</p></article>`).join('')}</section><div class="article-actions">${button('В каталог игр','#/catalog','arrow',true)}${button('Частые вопросы','#/support')}</div>`;
}
function about() {
  return pageHead('О деморежиме','Winteri Rent Test показывает, как работает интерфейс аренды игровых аккаунтов.')+
    `<section class="glass info-panel article"><h2>Что можно проверить</h2><p>Каталог, подбор срока, корзину, тестовый вход, оформление заказа и продление аренды.</p><h2>Данные и оплаты</h2><p>Ассортимент, цены и заказы демонстрационные. Сайт не принимает оплату, не выдаёт игровые аккаунты и не запрашивает персональные данные.</p><h2>Игры и изображения</h2><p>Права на игры, названия, обложки и товарные знаки принадлежат их правообладателям. Проект не связан с издателями и платформами.</p><a class="accent-link" href="https://github.com/winteri9/winteri-rent-test/blob/main/SOURCES.md" target="_blank" rel="noopener noreferrer">Источники каталога ${icon('external')}</a></section>`;
}
function notFound() {
  return pageHead('Страница не найдена')+empty('Такой страницы нет','Откройте каталог и выберите игру.','search',button('В каталог игр','#/catalog','arrow',true));
}


function parseRoute() {
  const [path, query] = (location.hash.slice(1) || '/').split('?');
  const [, page = '', id = ''] = path.split('/');
  const params = new URLSearchParams(query);
  const platform = params.get('platform'), genre = params.get('genre'), sort = params.get('sort'), days = params.get('days');
  return {
    page: page || 'home', tab:id, game:findGame(id), params,
    filters:{
      platform:Object.hasOwn(platforms,platform) ? platform : 'all',
      genre:genres.includes(genre) ? genre : 'all', days:Object.hasOwn(terms,days) ? days : 'all',
      sort:['price-up','price-down','new','alphabet'].includes(sort) ? sort : 'popular',
      search:(params.get('q') || '').slice(0,100), view:params.get('view')==='list' ? 'list' : 'grid'
    }
  };
}
function startDetail(next) {
  const game = next.game;
  const preferred = next.params.get('platform');
  const extended = state.signedIn && state.orders.flatMap(order=>order.items).find(item=>item.key===next.params.get('extend') && item.end>Date.now() && item.id===game.id);
  return { picture:0, days:1, platform:extended?.platform ?? (game.platforms.includes(preferred) ? preferred : game.platforms[0]), extension:extended?.key, originalRental:extended || null };
}
function render(newRoute = false) {
  const next = parseRoute();
  if (newRoute) {
    if (dialog.open) dialog.close();
    toast.classList.remove('visible');
  }
  if (next.page === 'game' && next.game && (newRoute || !detail)) detail = startDetail(next);
  route = next;
  header();
  footer();
  const views = {home,catalog,cart,checkout:()=>cart(true),profile,success:confirmation,guide,support,about,game:()=> route.game ? gamePage(route.game) : notFound()};
  main.innerHTML = (Object.hasOwn(views,route.page) ? views[route.page] : notFound)();
  main.dataset.page = route.page;
  const title = $('h1',main);
  document.title = route.page === 'home' ? 'Winteri Rent Test — аренда игровых аккаунтов' : title.textContent+' · Winteri Rent Test';
  setTheme(route.page === 'game' && route.game ? detail.platform : route.filters.platform);
  if (route.page === 'home' || route.page === 'catalog') paintResults();
  if (route.page === 'game' && route.game) platformEdition();
  if (newRoute) {
    window.scrollTo(0,0);
    if (route.params.get('focus') === 'search' && $('input[type=search]')) $('input[type=search]').focus();
    else main.focus({preventScroll:true});
    if (routeNotice) {
      announce(routeNotice);
      routeNotice = undefined;
    }
  }
}
function filter(key,value) {
  route.filters[key] = value;
  const fields = {platform:'platform',genre:'genre',days:'days',sort:'sort',search:'q',view:'view'};
  const defaults = {platform:'all',genre:'all',days:'all',sort:'popular',search:'',view:'grid'};
  const params = new URLSearchParams();
  for (const [field,id] of Object.entries(fields)) {
    if (route.filters[field] !== defaults[field]) params.set(id,route.filters[field]);
  }
  history.replaceState(null,'',(route.page==='home' ? '#/' : '#/catalog')+(params.size ? '?'+params : ''));
  setTheme(route.filters.platform);
  const heroCatalog = $('.hero-actions .primary');
  if (heroCatalog) heroCatalog.href = catalogUrl(route.filters.platform);
  const platformSelect = $('[data-filter=platform]');
  if (platformSelect) platformSelect.value = route.filters.platform;
  main.querySelectorAll('[data-action="filter-platform"]').forEach(el => el.setAttribute('aria-pressed',String(el.dataset.value===route.filters.platform)));
  main.querySelectorAll('[data-action="view"]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.value===route.filters.view)));
  paintResults(true);
}
function announce(message, link) {
  toast.innerHTML = `${icon('check')}<span>${message}</span>${link ? '<a href="#/cart">Открыть корзину</a>' : ''}`;
  toast.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>toast.classList.remove('visible'),5500);
}
function showSignIn(trigger) {
  pendingSignIn = route.page;
  dialogTrigger = trigger;
  dialog.innerHTML = `<div class="dialog-body"><button class="icon-button glass dialog-close" data-action="close" aria-label="Закрыть">${icon('close')}</button><span class="dialog-mark">${icon('user')}</span><h2 id="login-title">Тестовый профиль</h2><p>Войдите одним нажатием, чтобы оформить заказ и увидеть аренду в личном кабинете.</p><button class="button primary wide" data-action="signin" autofocus>Войти в тестовый профиль ${icon('arrow')}</button></div>`;
  dialog.setAttribute('aria-labelledby','login-title');
  dialog.showModal();
}
function addToCart() {
  const item = {id:route.game.id,platform:detail.platform,days:detail.days,extension:detail.extension};
  const existing = state.cart.findIndex(entry=>entry.id===item.id && entry.platform===item.platform && entry.extension===item.extension);
  if (existing < 0) state.cart.push(item);
  else state.cart[existing] = item;
  save();
  header();
  if (!reducedMotion.matches) {
    $('.cart-link').animate([
      {boxShadow:'0 0 0 0 var(--platform-light)'},
      {boxShadow:'0 0 16px 3px color-mix(in srgb,var(--platform-light) 65%,transparent)'},
      {boxShadow:'0 0 0 0 transparent'}
    ],{duration:630,easing:motionEase});
    $('.cart-count').animate([{scale:'.78'},{scale:'1.28',offset:.45},{scale:'1'}],{duration:420,easing:motionEase});
  }
  announce(existing < 0 ? 'Игра добавлена в корзину' : 'Аренда обновлена в корзине',true);
}
function confirmOrder() {
  if (!state.signedIn || !state.cart.length) return;
  const at = Date.now();
  const order = { at, number:1001+state.orders.length, amount:total(), summary:state.cart.map(item=>({...item})), items:[] };
  for (const [index,item] of state.cart.entries()) {
    const rental = item.extension && state.orders.flatMap(previous=>previous.items).find(previous=>previous.key===item.extension && previous.end>at && previous.platform===item.platform && previous.id===item.id);
    if (rental) rental.end += item.days*day;
    else order.items.push({...item,key:order.number+'-'+index,end:at+item.days*day});
  }
  state.orders.unshift(order);
  state.cart = [];
  save();
  navigate('#/success');
}
const actions = {
  'filter-platform':value=>filter('platform',route.page==='home' && route.filters.platform===value ? 'all' : value),
  view:value=>filter('view',value),
  reset:()=>{
    history.replaceState(null,'',route.page==='home' ? '#/' : '#/catalog');
    render();
    ($('.search input') || $('select',main)).focus();
  },
  'detail-platform':value=>{
    detail.extension = value === detail.originalRental?.platform ? detail.originalRental.key : undefined;
    detail.platform = value;
    setTheme(value);
    platformEdition();
    main.querySelectorAll('[data-action="detail-platform"]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.value===value)));
    $('.rent-box h2').textContent = detail.extension ? 'Продление аренды' : 'Аренда аккаунта';
  },
  term:value=>{
    if (detail.days === Number(value)) return;
    detail.days = Number(value);
    const price = $('#rent-price');
    price.textContent = money(quote(route.game,detail.days));
    if (!reducedMotion.matches) {
      price.getAnimations().forEach(animation=>animation.cancel());
      price.animate([{opacity:.55,translate:'0 5px'},{opacity:1,translate:'0 0'}],{duration:250,easing:motionEase});
    }
    main.querySelectorAll('[data-action="term"]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.value===value)));
  },
  picture:value=>showPicture(Number(value),Math.sign(Number(value)-detail.picture)),
  'gallery-prev':()=>stepPicture(-1),
  'gallery-next':()=>stepPicture(1),
  login:(_,element)=>showSignIn(element),
  close:()=>dialog.close(),
  signin:()=>{
    dialog.close();
    state.signedIn = true;
    save();
    if (pendingSignIn==='profile') navigate('#/profile/rentals');
    else {
      render();
      (pendingSignIn==='checkout' ? $('[data-action=confirm]') : $('.account-link')).focus();
    }
    announce('Тестовый профиль открыт');
  },
  logout:()=>{
    state.signedIn=false;
    state.orders=[];
    state.cart.forEach(item=>delete item.extension);
    state.cart = state.cart.filter((item,index,all)=>index===all.findIndex(other=>other.id===item.id && other.platform===item.platform));
    save();
    routeNotice = 'Вы вышли из профиля';
    navigate(homeUrl);
  },
  add:addToCart,
  remove:value=>{
    state.cart.splice(Number(value),1);
    save();
    render();
    ($('[data-action=remove]') || main).focus();
    announce('Позиция удалена из корзины');
  },
  checkout:()=>navigate('#/checkout'),
  confirm:confirmOrder
};
main.addEventListener('pointermove',event=>{
  const tile = event.target.closest('.deck-slot');
  if (!tile || event.pointerType!=='mouse' || reducedMotion.matches) return;
  const rect = tile.getBoundingClientRect();
  const coordinate = amount=>Math.round(Math.max(0,Math.min(1,amount))*100)+'%';
  tile.style.setProperty('--light-x',coordinate((event.clientX-rect.left)/rect.width));
  tile.style.setProperty('--light-y',coordinate((event.clientY-rect.top)/rect.height));
},{passive:true});

let swipe;
main.addEventListener('pointerdown',event=>{
  if (!event.isPrimary || event.pointerType==='mouse' || !event.target.matches('[data-swipe]')) return;
  swipe = {pointer:event.pointerId,x:event.clientX,y:event.clientY,target:event.target};
  event.target.setPointerCapture(event.pointerId);
});
main.addEventListener('pointerup',event=>{
  if (event.pointerId!==swipe?.pointer) return;
  const {x,y,target} = swipe;
  swipe = undefined;
  const dx = event.clientX-x;
  if (target.isConnected && Math.abs(dx)>44 && Math.abs(dx)>Math.abs(event.clientY-y)*1.3) stepPicture(dx<0 ? 1 : -1);
});
main.addEventListener('lostpointercapture',event=>{
  if (event.pointerId===swipe?.pointer) swipe = undefined;
});
document.addEventListener('click',event=>{
  const skip = event.target.closest('.skip');
  if (skip) {
    event.preventDefault();
    main.focus();
    main.scrollIntoView();
    return;
  }
  const action = event.target.closest('[data-action]');
  if (action) {
    actions[action.dataset.action]?.(action.dataset.value,action);
    if (action.matches('.deck-slot') && event.pointerType==='touch' && !reducedMotion.matches) {
      $('.deck-glint',action).animate([
        {transform:'translateX(-140%) skewX(-23deg)',opacity:0},
        {opacity:.78,offset:.36},
        {transform:'translateX(140%) skewX(-23deg)',opacity:0}
      ],{duration:420,easing:motionEase});
    }
  }
  document.querySelectorAll('.site-header details[open]').forEach(menu=>{
    if (!menu.contains(event.target) || event.target.closest('a')) menu.open=false;
  });
  if (event.target.closest('.toast a')) toast.classList.remove('visible');
});
document.addEventListener('input',event=>{
  if (event.target.matches('.search input')) filter('search',event.target.value);
});
document.addEventListener('change',event=>{
  const { filter: field, cartLine } = event.target.dataset;
  if (field) filter(field,event.target.value);
  if (cartLine !== undefined) {
    state.cart[Number(cartLine)].days=Number(event.target.value);
    save();
    render();
    $('[data-cart-line="'+cartLine+'"]').focus();
  }
});
document.addEventListener('keydown',event=>{
  if (event.key==='Escape') {
    const opened=$('.site-header details[open]');
    if (opened) {opened.open=false;$('summary',opened).focus();}
  }
});
dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
dialog.addEventListener('close',()=>{if(document.contains(dialogTrigger))dialogTrigger.focus();});
window.addEventListener('hashchange',()=>render(true));
render(Boolean(location.hash));
