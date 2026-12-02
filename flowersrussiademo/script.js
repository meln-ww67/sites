
const products = [
  {id:1,name:'Нежный рассвет',price:3200,category:'tender',tag:'Бестселлер',desc:'Воздушная композиция в мягких розовых и кремовых оттенках. Нежный подарок для особенного дня.',size:'Средний букет',composition:'Розы, сезонные цветы, декоративная зелень',image:'https://images.unsplash.com/photo-1520763185298-1b434c919102?auto=format&fit=crop&w=900&q=85'},
  {id:2,name:'Розовое облако',price:4100,category:'roses',tag:'Розы',desc:'Пышный букет из розовых роз — классика, которая всегда говорит о чувствах.',size:'25–35 см',composition:'Розовые розы, упаковка, лента',image:'https://images.unsplash.com/photo-1494972308805-463bc619d34e?auto=format&fit=crop&w=900&q=85'},
  {id:3,name:'Тёплые объятия',price:3600,category:'mix',tag:'Авторский',desc:'Сочетание фактурных цветов и нежной зелени в естественном, свободном стиле.',size:'Средний букет',composition:'Сезонные цветы, зелень, упаковка',image:'https://images.unsplash.com/photo-1563241527-3004b7be0ffd?auto=format&fit=crop&w=900&q=85'},
  {id:4,name:'Сто оттенков любви',price:5200,category:'roses',tag:'Розы',desc:'Выразительный букет из роз для признания, годовщины или большого праздника.',size:'Большой букет',composition:'Розы, декоративная зелень, лента',image:'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?auto=format&fit=crop&w=900&q=85'},
  {id:5,name:'Летнее настроение',price:2900,category:'mix',tag:'Авторский',desc:'Яркая цветочная история с живым настроением и лёгкими сезонными акцентами.',size:'Средний букет',composition:'Сезонные цветы, зелень',image:'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=900&q=85'},
  {id:6,name:'Белая симфония',price:3900,category:'mono',tag:'Монобукет',desc:'Лаконичный букет в светлой гамме — элегантный выбор для любого повода.',size:'Средний букет',composition:'Белые цветы одного сорта, упаковка',image:'https://images.unsplash.com/photo-1525310072745-f49212b5ac6d?auto=format&fit=crop&w=900&q=85'},
  {id:7,name:'Пудровая нежность',price:4500,category:'tender',tag:'Нежные оттенки',desc:'Пастельные оттенки, мягкие линии и много воздушности в одной композиции.',size:'Большой букет',composition:'Розы, сезонные цветы, зелень',image:'https://images.unsplash.com/photo-1561181286-d3fee7d55364?auto=format&fit=crop&w=900&q=85'},
  {id:8,name:'Красная классика',price:4800,category:'roses',tag:'Монобукет',desc:'Насыщенные красные розы — эффектный жест, который не нуждается в лишних словах.',size:'Большой букет',composition:'Красные розы, лента, упаковка',image:'https://images.unsplash.com/photo-1548094967-e25a127d1d2d?auto=format&fit=crop&w=900&q=85'}
];

const CART_KEY = 'flowersRussiaCart';

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_KEY) || '[]');

    if (!Array.isArray(saved)) return [];

    return saved
      .filter(item => item && products.some(p => p.id === Number(item.id)))
      .map(item => ({
        id: Number(item.id),
        qty: Math.max(1, Math.floor(Number(item.qty) || 1))
      }));
  } catch {
    return [];
  }
}

let cart = loadCart();
let activeFilter = 'all';
let currentProduct = null;
let detailQty = 1;
let toastTimer;

const money = n =>
  new Intl.NumberFormat('ru-RU').format(n) + ' ₽';

const byId = id =>
  products.find(p => p.id === Number(id));

function saveCart() {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  } catch (error) {
    console.error('Не удалось сохранить корзину:', error);
  }

  updateCartCount();
}

function updateCartCount() {
  const count = document.getElementById('cartCount');

  if (count) {
    count.textContent = cart.reduce((sum, item) => sum + item.qty, 0);
  }
}

function productCard(p) {
  return `
    <article class="product-card" data-open-product="${p.id}">
      <div class="product-image-wrap">
        <img src="${p.image}" alt="${p.name}" loading="lazy">
        <span class="product-tag">${p.tag}</span>
        <button class="quick-add" data-add="${p.id}" aria-label="Добавить ${p.name} в корзину">+</button>
      </div>
      <div class="product-info">
        <h3>${p.name}</h3>
        <p>${p.size} · ${p.composition.split(',')[0]}</p>
        <strong class="product-price">${money(p.price)}</strong>
      </div>
    </article>
  `;
}

function renderFeatured() {
  document.getElementById('featuredGrid').innerHTML =
    products.slice(0, 4).map(productCard).join('');
}

function renderCatalog() {
  let list = products.filter(p =>
    activeFilter === 'all' || p.category === activeFilter
  );

  const sort = document.getElementById('sortSelect').value;

  if (sort === 'cheap') {
    list.sort((a, b) => a.price - b.price);
  }

  if (sort === 'expensive') {
    list.sort((a, b) => b.price - a.price);
  }

  document.getElementById('catalogGrid').innerHTML =
    list.map(productCard).join('');
}

function showPage(name) {
  const page = document.getElementById('page-' + name);

  if (!page) name = 'home';

  document.querySelectorAll('.page').forEach(p => {
    p.classList.toggle('active', p.dataset.page === name);
  });

  document.querySelectorAll('.nav-link').forEach(link => {
    link.classList.toggle('active', link.dataset.page === name);
  });

  document.getElementById('mainNav').classList.remove('open');

  window.scrollTo({ top: 0, behavior: 'smooth' });

  if (name === 'catalog') renderCatalog();
  if (name === 'cart') renderCart();
}

function navigate(name) {
  if (!document.getElementById('page-' + name)) return;

  showPage(name);

  if (location.hash !== '#' + name) {
    history.pushState(null, '', '#' + name);
  }
}

function openProduct(id) {
  const p = byId(id);
  if (!p) return;

  currentProduct = p;
  detailQty = 1;

  document.getElementById('productDetail').innerHTML = `
    <img class="detail-image" src="${p.image}" alt="${p.name}">

    <div class="detail-info">
      <p class="eyebrow">ЦВЕТОЧНАЯ КОЛЛЕКЦИЯ · ${p.tag.toUpperCase()}</p>

      <h1>${p.name}</h1>

      <p class="detail-description">${p.desc}</p>

      <p class="detail-description">
        <b>Состав:</b> ${p.composition}<br>
        <b>Размер:</b> ${p.size}
      </p>

      <div class="detail-price">${money(p.price)}</div>

      <div class="detail-actions">
        <div class="quantity">
          <button data-detail-minus>−</button>
          <span id="detailQty">1</span>
          <button data-detail-plus>+</button>
        </div>

        <button class="button button-dark" data-detail-add>
          Добавить в корзину <span>↗</span>
        </button>
      </div>

      <p class="demo-note" style="margin:22px 0 0">
        Демонстрационная позиция. Наличие, состав и цену нужно подтвердить у магазина.
      </p>
    </div>
  `;

  navigate('product');
}

function addToCart(id, qty = 1) {
  const p = byId(id);
  if (!p) return;

  const amount = Math.max(1, Math.floor(Number(qty) || 1));
  const found = cart.find(item => item.id === p.id);

  if (found) {
    found.qty += amount;
  } else {
    cart.push({ id: p.id, qty: amount });
  }

  saveCart();
  toast('Букет добавлен в корзину');
}

function changeQty(id, delta) {
  const item = cart.find(i => i.id === Number(id));
  if (!item) return;

  item.qty += delta;

  if (item.qty <= 0) {
    cart = cart.filter(i => i.id !== Number(id));
  }

  saveCart();
  renderCart();
}

function renderCart() {
  const wrap = document.getElementById('cartItems');
  const summary = document.getElementById('cartSummary');

  if (!cart.length) {
    wrap.innerHTML = `
      <div class="empty-cart">
        <div class="empty-icon">✿</div>
        <h3>В корзине пока пусто</h3>
        <p>Самое время выбрать букет для особенного момента.</p>
        <button class="button button-dark" data-go="catalog">
          Перейти в каталог ↗
        </button>
      </div>
    `;

    summary.innerHTML = '';
    return;
  }

  wrap.innerHTML = cart.map(item => {
    const p = byId(item.id);
    if (!p) return '';

    return `
      <div class="cart-item">
        <img src="${p.image}" alt="${p.name}">

        <div>
          <h3>${p.name}</h3>
          <p>${money(p.price)} за букет</p>

          <div class="quantity">
            <button data-cart-minus="${p.id}">−</button>
            <span>${item.qty}</span>
            <button data-cart-plus="${p.id}">+</button>
          </div>
        </div>

        <div>
          <b>${money(p.price * item.qty)}</b><br>
          <button class="remove-item" data-remove="${p.id}">Удалить</button>
        </div>
      </div>
    `;
  }).join('');

  const total = cart.reduce((sum, item) => {
    const p = byId(item.id);
    return sum + (p ? p.price * item.qty : 0);
  }, 0);

  const count = cart.reduce((sum, item) => sum + item.qty, 0);

  summary.innerHTML = `
    <h2>Ваш заказ</h2>

    <div class="summary-row">
      <span>Букеты (${count})</span>
      <b>${money(total)}</b>
    </div>

    <div class="summary-row">
      <span>Доставка</span>
      <span>Уточнить</span>
    </div>

    <div class="summary-row summary-total">
      <span>Итого</span>
      <b>${money(total)}</b>
    </div>

    <p style="font-size:10px;color:#817477;line-height:1.7">
      Это демонстрационная корзина. Для подтверждения наличия и заказа свяжитесь с магазином.
    </p>

    <a class="button button-dark"
       href="https://vk.ru/flowers_tomsk70"
       target="_blank"
       rel="noopener">
       Уточнить заказ ВКонтакте ↗
    </a>
  `;
}

function toast(message) {
  const el = document.getElementById('toast');

  el.textContent = message;
  el.classList.add('show');

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    el.classList.remove('show');
  }, 2200);
}

// Главный обработчик нажатий
document.addEventListener('click', e => {

  // ВАЖНО: обрабатываем только ссылки, а не целые секции сайта
  const nav = e.target.closest('a[data-page]');

  if (nav) {
    e.preventDefault();
    navigate(nav.dataset.page);
    return;
  }

  const go = e.target.closest('[data-go]');

  if (go) {
    navigate(go.dataset.go);
    return;
  }

  const add = e.target.closest('[data-add]');

  if (add) {
    e.stopPropagation();
    addToCart(add.dataset.add);
    return;
  }

  const card = e.target.closest('[data-open-product]');

  if (card) {
    openProduct(card.dataset.openProduct);
    return;
  }

  if (e.target.closest('#cartOpen')) {
    navigate('cart');
    return;
  }

  if (e.target.closest('#menuToggle')) {
    document.getElementById('mainNav').classList.toggle('open');
    return;
  }

  if (e.target.closest('[data-detail-minus]')) {
    detailQty = Math.max(1, detailQty - 1);
    document.getElementById('detailQty').textContent = detailQty;
    return;
  }

  if (e.target.closest('[data-detail-plus]')) {
    detailQty++;
    document.getElementById('detailQty').textContent = detailQty;
    return;
  }

  if (e.target.closest('[data-detail-add]')) {
    if (currentProduct) {
      addToCart(currentProduct.id, detailQty);
    }
    return;
  }

  const minus = e.target.closest('[data-cart-minus]');

  if (minus) {
    changeQty(minus.dataset.cartMinus, -1);
    return;
  }

  const plus = e.target.closest('[data-cart-plus]');

  if (plus) {
    changeQty(plus.dataset.cartPlus, 1);
    return;
  }

  const remove = e.target.closest('[data-remove]');

  if (remove) {
    cart = cart.filter(i => i.id !== Number(remove.dataset.remove));
    saveCart();
    renderCart();
    return;
  }

  const filter = e.target.closest('[data-filter]');

  if (filter) {
    activeFilter = filter.dataset.filter;

    document.querySelectorAll('.filter').forEach(button => {
      button.classList.toggle('active', button === filter);
    });

    renderCatalog();
  }
});

// Сортировка
document.getElementById('sortSelect').addEventListener('change', renderCatalog);

// История браузера: назад и вперёд
function handleLocationChange() {
  const name = location.hash.slice(1) || 'home';

  if (document.getElementById('page-' + name)) {
    showPage(name);
  } else {
    showPage('home');
  }
}

window.addEventListener('popstate', handleLocationChange);
window.addEventListener('hashchange', handleLocationChange);

// Первоначальная загрузка
renderFeatured();
renderCatalog();
updateCartCount();
handleLocationChange();
