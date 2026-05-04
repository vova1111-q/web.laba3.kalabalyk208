document.addEventListener('DOMContentLoaded', () => {
  const products = [
    { id: 1, name: 'Балі Resort', type: 'Тури', price: 18900, discount: 35, image: 'https://images.unsplash.com/photo-1540541338287-41700207dee6?q=80&w=1740&auto=format&fit=crop', description: 'Пляжний відпочинок, вілли.' },
    { id: 2, name: 'Карпатський WeekEnd', type: 'Україна', price: 2700, discount: 15, image: 'https://plus.unsplash.com/premium_photo-1673618783715-b12ce989b946?q=80&w=1742&auto=format&fit=crop', description: 'Активний відпочинок у горах.' },
    { id: 3, name: 'Прага Classic', type: 'Європа', price: 11500, discount: 20, image: 'https://images.unsplash.com/photo-1600623471616-8c1966c91ff6?q=80&w=1740&auto=format&fit=crop', description: 'Місто з історією та музеями.' },
    { id: 4, name: 'Лісабон City Tour', type: 'Європа', price: 14900, discount: 10, image: 'https://images.unsplash.com/photo-1675935123206-dacc60f43d59?q=80&w=1740&auto=format&fit=crop', description: 'Яскраве місто біля океану.' },
    { id: 5, name: 'Одеса', type: 'Україна', price: 4200, discount: 18, image: 'https://images.unsplash.com/photo-1558003733-5133da3a6f24?q=80&w=1742&auto=format&fit=crop', description: 'Море, набережна, ресторани.' },
    { id: 6, name: 'Туреччина All Inclusive', type: 'Тури', price: 22300, discount: 27, image: 'https://images.unsplash.com/photo-1730196568851-382fa149eaa3?q=80&w=1740&auto=format&fit=crop', description: 'Готелі з харчуванням.' }
  ];

  const newsData = [
    { id: 1, date: '2026-05-04T10:15:00', title: 'Термінова акція: -30%', isImportant: true, body: 'Найвигідніша пропозиція сезону діє обмежений час.' },
    { id: 2, date: '2026-05-03T14:30:00', title: 'Оновлено систему', isImportant: false, body: 'Ми покращили швидкість оформлення заявок.' },
    { id: 3, date: '2026-05-01T09:00:00', title: 'Запуск зимових маршрутів', isImportant: false, body: 'Додано нові напрямки для зимового відпочинку.' },
    { id: 4, date: '2026-04-28T11:20:00', title: 'Нові тури до Азії', isImportant: true, body: 'Відкриваємо бронювання до Японії та Китаю.' },
    { id: 5, date: '2026-04-25T16:00:00', title: 'Зміни в графіку роботи', isImportant: false, body: 'Наш офіс працюватиме без вихідних у травні.' }
  ].sort((a, b) => new Date(b.date) - new Date(a.date));

  const state = {
    activeType: 'Усі', sort: 'default', search: '', minPrice: '', maxPrice: '',
    visibleCount: 6, compactView: false, cart: [],
    newsVisible: 3, activeNewsId: null,
    chartType: 'pie', chartInstance: null
  };

  const els = {
    globalSearch: document.getElementById('globalSearch'), searchBtn: document.getElementById('searchBtn'),
    cartBtn: document.getElementById('cartBtn'), cartCount: document.getElementById('cartCount'),
    typeFilters: document.getElementById('typeFilters'), sortSelect: document.getElementById('sortSelect'),
    minPrice: document.getElementById('minPrice'), maxPrice: document.getElementById('maxPrice'),
    resetFilters: document.getElementById('resetFilters'), productGrid: document.getElementById('productGrid'),
    resultInfo: document.getElementById('resultInfo'), loadMoreBtn: document.getElementById('loadMoreBtn'),
    cartDrawer: document.getElementById('cartDrawer'), closeCart: document.getElementById('closeCart'),
    cartItems: document.getElementById('cartItems'), cartTotal: document.getElementById('cartTotal'),
    newsSidebar: document.getElementById('newsSidebar'), newsMainContent: document.getElementById('newsMainContent'),
    loadMoreNewsBtn: document.getElementById('loadMoreNewsBtn'),
    chartCanvas: document.getElementById('myChart'), chartTypeSelect: document.getElementById('chartTypeSelect'),
    toast: document.getElementById('toast'), toggleView: document.getElementById('toggleView')
  };

  function formatUAH(value) { return `${value.toLocaleString('uk-UA')} грн`; }
  function showToast(msg) { els.toast.textContent = msg; els.toast.classList.remove('hidden'); setTimeout(() => els.toast.classList.add('hidden'), 2000); }

  // --- НОВИНИ (Акордеон для мобільних) ---
  function renderNews() {
    const visibleNews = newsData.slice(0, state.newsVisible);
    
    els.newsSidebar.innerHTML = visibleNews.map(item => {
      const d = new Date(item.date);
      const timeStr = `${d.toLocaleDateString('uk-UA')} ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;
      const fontWeightClass = item.isImportant ? 'important' : '';
      const isActive = state.activeNewsId === item.id ? 'active' : '';
      
      return `
        <div class="news-item-wrap ${isActive}" data-id="${item.id}">
          <div class="news-headline">
            <strong class="${fontWeightClass}">${item.title}</strong>
            <small>${timeStr}</small>
          </div>
          <div class="news-body-mobile">
            ${item.body}
          </div>
        </div>
      `;
    }).join('');

    els.loadMoreNewsBtn.style.display = state.newsVisible < newsData.length ? 'inline-block' : 'none';

    document.querySelectorAll('.news-item-wrap').forEach(el => {
      el.addEventListener('click', () => {
        const id = Number(el.dataset.id);
        state.activeNewsId = state.activeNewsId === id ? null : id;
        renderNews(); 
        renderNewsContent(); 
      });
    });
  }

  function renderNewsContent() {
    if (!state.activeNewsId) {
      els.newsMainContent.innerHTML = '<div class="news-placeholder">Виберіть новину зліва для читання</div>';
      return;
    }
    const item = newsData.find(n => n.id === state.activeNewsId);
    if(item) {
      els.newsMainContent.innerHTML = `
        <h3>${item.title}</h3>
        <p style="color:var(--muted); font-size:0.9rem;">${new Date(item.date).toLocaleString('uk-UA')}</p>
        <p>${item.body}</p>
      `;
    }
  }

  els.loadMoreNewsBtn.addEventListener('click', () => {
    state.newsVisible += 2;
    renderNews();
  });

  // --- КАТАЛОГ ТА ФІЛЬТРИ ---
  function buildTypeFilters() {
    const types = ['Усі', ...new Set(products.map(p => p.type))];
    els.typeFilters.innerHTML = types.map(type => `<button class="filter-tab ${type === state.activeType ? 'active' : ''}" data-type="${type}" type="button">${type}</button>`).join('');
  }

  function applyFilters(list) {
    let f = [...list];
    
    if (state.activeType !== 'Усі') f = f.filter(i => i.type === state.activeType);
    if (state.search) f = f.filter(i => i.name.toLowerCase().includes(state.search.toLowerCase()));
    if (state.minPrice !== '') f = f.filter(i => i.price >= Number(state.minPrice));
    if (state.maxPrice !== '') f = f.filter(i => i.price <= Number(state.maxPrice));
    
    if (state.sort === 'name-asc') f.sort((a, b) => a.name.localeCompare(b.name));
    if (state.sort === 'name-desc') f.sort((a, b) => b.name.localeCompare(a.name));
    if (state.sort === 'price-asc') f.sort((a, b) => a.price - b.price);
    if (state.sort === 'price-desc') f.sort((a, b) => b.price - a.price);
    
    return f;
  }

  function renderProducts() {
    const filtered = applyFilters(products);
    const visible = filtered.slice(0, state.visibleCount);
    
    els.resultInfo.textContent = `Показано ${visible.length} з ${filtered.length}`;
    els.productGrid.innerHTML = visible.map(item => `
      <article class="product-card" draggable="true" data-id="${item.id}">
        <div class="product-image"><img src="${item.image}" alt=""><span class="discount">-${item.discount}%</span></div>
        <div class="product-content">
          <h3>${item.name}</h3><div class="product-type">${item.type}</div>
          <div class="price">${formatUAH(item.price)}</div>
          <button class="primary add-cart" data-id="${item.id}" type="button">У кошик</button>
        </div>
      </article>
    `).join('');

    document.querySelectorAll('.add-cart').forEach(btn => btn.addEventListener('click', () => addToCart(Number(btn.dataset.id))));
    bindDragAndDrop();
    updateChart(filtered); 
  }

  // --- КОШИК ---
  function addToCart(id) {
    const product = products.find(p => p.id === id);
    const existing = state.cart.find(i => i.id === id);
    
    if (existing) { existing.qty += 1; } 
    else { state.cart.push({ ...product, qty: 1 }); }
    renderCart();
    showToast('Додано в кошик');
  }

  function renderCart() {
    els.cartCount.textContent = state.cart.reduce((s, i) => s + i.qty, 0);
    
    if (!state.cart.length) {
      els.cartItems.innerHTML = '<p>Кошик порожній.</p>';
      els.cartTotal.textContent = '0 грн';
      return;
    }

    let total = 0;
    els.cartItems.innerHTML = state.cart.map(item => {
      const sum = item.price * item.qty;
      total += sum;
      return `
        <div class="cart-item">
          <div class="cart-item-details">
            <strong>${item.name}</strong>
            <small>${formatUAH(item.price)} за од.</small>
          </div>
          <div class="cart-item-actions" style="display:flex; align-items:center; gap:8px;">
            <input type="number" min="1" class="cart-qty-input" data-id="${item.id}" value="${item.qty}" style="width:60px;">
            <strong>${formatUAH(sum)}</strong>
            <button class="secondary remove-item" data-id="${item.id}">✕</button>
          </div>
        </div>
      `;
    }).join('');

    els.cartTotal.textContent = formatUAH(total);

    document.querySelectorAll('.cart-qty-input').forEach(inp => {
      inp.addEventListener('change', (e) => {
        const id = Number(e.target.dataset.id);
        const newQty = Number(e.target.value);
        const item = state.cart.find(i => i.id === id);
        if(item && newQty > 0) { item.qty = newQty; renderCart(); }
      });
    });

    document.querySelectorAll('.remove-item').forEach(btn => {
      btn.addEventListener('click', () => {
        state.cart = state.cart.filter(i => i.id !== Number(btn.dataset.id));
        renderCart();
      });
    });
  }

  // --- DRAG AND DROP ---
  function bindDragAndDrop() {
    const cards = document.querySelectorAll('.product-card[draggable="true"]');
    cards.forEach(card => {
      card.addEventListener('dragstart', (e) => {
        e.dataTransfer.setData('text/plain', card.dataset.id);
      });
    });
  }

  els.cartBtn.addEventListener('dragover', (e) => e.preventDefault()); 
  els.cartBtn.addEventListener('drop', (e) => {
    e.preventDefault();
    const id = e.dataTransfer.getData('text/plain');
    if(id) {
      addToCart(Number(id));
      els.cartDrawer.classList.add('open'); 
    }
  });

  // --- ГРАФІКА 2D ---
  function updateChart(filteredProducts) {
    if (!els.chartCanvas) return;

    const counts = {};
    filteredProducts.forEach(p => { counts[p.type] = (counts[p.type] || 0) + 1; });

    const labels = Object.keys(counts);
    const dataValues = Object.values(counts);

    if (state.chartInstance) { state.chartInstance.destroy(); }

    state.chartInstance = new Chart(els.chartCanvas, {
      type: state.chartType,
      data: {
        labels: labels,
        datasets: [{
          label: 'Кількість пропозицій',
          data: dataValues,
          backgroundColor: ['rgba(37, 99, 235, 0.6)', 'rgba(16, 185, 129, 0.6)', 'rgba(245, 158, 11, 0.6)', 'rgba(239, 68, 68, 0.6)'],
          borderColor: ['#1d4ed8', '#059669', '#d97706', '#dc2626'],
          borderWidth: 1
        }]
      },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } }
    });
  }

  els.chartTypeSelect.addEventListener('change', (e) => {
    state.chartType = e.target.value;
    updateChart(applyFilters(products));
  });

  // --- СЛУХАЧІ ДЛЯ ФІЛЬТРІВ ТА ПОШУКУ ---
  els.globalSearch.addEventListener('input', (e) => {
    state.search = e.target.value.trim();
    renderProducts();
  });

  els.searchBtn.addEventListener('click', () => {
    state.search = els.globalSearch.value.trim();
    renderProducts();
  });

  els.sortSelect.addEventListener('change', (e) => {
    state.sort = e.target.value;
    renderProducts();
  });

  els.minPrice.addEventListener('input', (e) => {
    state.minPrice = e.target.value;
    renderProducts();
  });

  els.maxPrice.addEventListener('input', (e) => {
    state.maxPrice = e.target.value;
    renderProducts();
  });

  els.resetFilters.addEventListener('click', () => {
    state.activeType = 'Усі';
    state.search = '';
    state.minPrice = '';
    state.maxPrice = '';
    state.sort = 'default';
    
    els.globalSearch.value = '';
    els.minPrice.value = '';
    els.maxPrice.value = '';
    els.sortSelect.value = 'default';
    
    document.querySelectorAll('.filter-tab').forEach(b => {
      b.classList.toggle('active', b.dataset.type === 'Усі');
    });

    renderProducts();
  });

  // --- БАЗОВІ ПОДІЇ ---
  els.cartBtn.addEventListener('click', () => els.cartDrawer.classList.add('open'));
  els.closeCart.addEventListener('click', () => els.cartDrawer.classList.remove('open'));
  
  if (els.toggleView) {
    els.toggleView.addEventListener('click', () => {
      state.compactView = !state.compactView;
      els.productGrid.classList.toggle('compact', state.compactView);
    });
  }

  els.typeFilters.addEventListener('click', e => {
    if (!e.target.dataset.type) return;
    state.activeType = e.target.dataset.type;
    document.querySelectorAll('.filter-tab').forEach(b => b.classList.toggle('active', b === e.target));
    renderProducts();
  });
  
  // Ініціалізація
  buildTypeFilters();
  renderNews();
  renderProducts();
  renderCart();
});