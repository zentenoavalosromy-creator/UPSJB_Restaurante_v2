(() => {
  'use strict';

  const STORAGE_KEY = 'draffi_dashboard_v3';
  const clone = (value) => JSON.parse(JSON.stringify(value));
  const initial = window.DRAFFI_INITIAL_DATA;
  const ACCOUNTS = {
    administrador: { password: 'raffi12345', displayName: 'Administrador', role: 'Administrador', initials: 'AD' },
    mesera: { password: 'mesera12345', displayName: 'Mesera', role: 'Mesera', initials: 'ME' }
  };
  const PAGE_ACCESS = {
    Administrador: ['dashboard', 'pedidos', 'platos', 'inventario', 'ventas', 'usuarios'],
    Mesera: ['pedidos', 'platos']
  };
  let currentUser = null;
  let db = loadData();
  let currentPage = 'dashboard';
  let searchTerm = '';
  let orderDraft = [];

  const content = document.getElementById('pageContent');
  const appShell = document.getElementById('appShell');
  const loginScreen = document.getElementById('loginScreen');
  const loginForm = document.getElementById('loginForm');
  const loginError = document.getElementById('loginError');
  const modalRoot = document.getElementById('modalRoot');
  const toastRegion = document.getElementById('toastRegion');
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebarOverlay');

  function localDateKey(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  function salesWindow(existing = []) {
    const today = new Date();
    const rows = [];
    for (let offset = 6; offset >= 0; offset -= 1) {
      const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - offset);
      const key = localDateKey(date);
      const old = existing.find((entry) => entry.date === key);
      rows.push({
        date: key,
        day: new Intl.DateTimeFormat('es-PE', { weekday: 'short' }).format(date).replace('.', ''),
        amount: Number(old?.amount) || 0
      });
    }
    return rows;
  }

  function loadData() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      const data = stored ? JSON.parse(stored) : clone(initial);
      data.orders = Array.isArray(data.orders) ? data.orders : [];
      data.dishes = Array.isArray(data.dishes) ? data.dishes : clone(initial.dishes);
      data.inventory = Array.isArray(data.inventory) ? data.inventory : clone(initial.inventory);
      data.users = Array.isArray(data.users) ? data.users : clone(initial.users);
      data.sales = salesWindow(Array.isArray(data.sales) ? data.sales : []);
      // Actualiza las imágenes de los productos incluidos en la carta inicial.
      data.dishes.forEach((dish) => {
        const originalDish = initial.dishes.find((entry) => entry.id === dish.id);
        if (originalDish) dish.image = originalDish.image;
      });
      return data;
    } catch (error) {
      console.warn('No se pudieron recuperar los datos guardados:', error);
      const fresh = clone(initial);
      fresh.sales = salesWindow();
      return fresh;
    }
  }

  function todaySalesAmount() {
    return Number(db.sales.find((item) => item.date === localDateKey())?.amount) || 0;
  }

  function recordSale(amount) {
    const today = localDateKey();
    let row = db.sales.find((item) => item.date === today);
    if (!row) {
      row = { date: today, day: new Intl.DateTimeFormat('es-PE', { weekday: 'short' }).format(new Date()).replace('.', ''), amount: 0 };
      db.sales.push(row);
    }
    row.amount = Number(row.amount || 0) + Number(amount || 0);
    db.sales = salesWindow(db.sales);
  }

  function imageForCategory(category) {
    if (category === 'Bebidas') return 'https://www.tastingtable.com/img/gallery/8-drinks-to-try-in-peru-temp-hed/l-intro-1722241619.jpg';
    if (category === 'Entradas') return 'https://www.hola.com/horizon/landscape/9384064293ee-papashuancaina-t.jpg?im=Resize%3D%281200%29';
    return 'https://www.peruforless.com/images/blog/lomo-saltado-1-1024x821.jpg';
  }

  function fallbackImageForCategory(category) {
    if (category === 'Bebidas') return 'assets/foods/limonada.svg';
    if (category === 'Entradas') return 'assets/foods/papa-huancaina.svg';
    return 'assets/foods/lomo-saltado.svg';
  }

  function imageElement(src, alt, className = '', category = 'Segundos') {
    return `<img src="${escapeHtml(src || imageForCategory(category))}" data-fallback="${fallbackImageForCategory(category)}" onerror="this.onerror=null;this.src=this.dataset.fallback" alt="${escapeHtml(alt)}" ${className ? `class="${className}"` : ''} loading="lazy">`;
  }

  function isAdministrator() { return currentUser?.role === 'Administrador'; }
  function canAccessPage(page) { return Boolean(currentUser && PAGE_ACCESS[currentUser.role]?.includes(page)); }

  function saveData() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch (error) {
      console.warn('No se pudieron guardar los cambios:', error);
      showToast('No se pudieron guardar los cambios en este navegador.');
    }
  }

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, (char) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[char]);
  }

  function money(value) {
    return new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN', minimumFractionDigits: 2 }).format(Number(value) || 0);
  }

  function initials(name) {
    return String(name || '').trim().split(/\s+/).slice(0, 2).map((part) => part.charAt(0)).join('').toUpperCase();
  }

  function matchesSearch(...values) {
    if (!searchTerm.trim()) return true;
    const haystack = values.join(' ').toLocaleLowerCase('es');
    return haystack.includes(searchTerm.trim().toLocaleLowerCase('es'));
  }

  function todayString() {
    return new Intl.DateTimeFormat('es-PE', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());
  }

  function updateHeader() {
    document.getElementById('todayLabel').textContent = todayString();
    document.getElementById('yearLabel').textContent = new Date().getFullYear();
    document.getElementById('pendingCount').textContent = db.orders.filter((order) => ['Pendiente', 'En preparación'].includes(order.status)).length;
    document.getElementById('breadcrumbCurrent').textContent = pageTitle(currentPage);
    if (currentUser) {
      document.getElementById('sidebarUserName').textContent = currentUser.displayName;
      document.getElementById('sidebarUserRole').textContent = currentUser.role === 'Administrador' ? 'Acceso completo' : 'Atención de pedidos';
      document.getElementById('sidebarAvatar').textContent = currentUser.initials;
      document.getElementById('topUserName').textContent = currentUser.displayName;
      document.getElementById('topUserRole').textContent = currentUser.role;
      document.getElementById('topAvatar').textContent = currentUser.initials;
    }
  }

  function pageTitle(page) {
    return ({ dashboard: 'Dashboard', pedidos: 'Pedidos', platos: 'Platos', inventario: 'Inventario', ventas: 'Ventas', usuarios: 'Usuarios' })[page] || 'Dashboard';
  }

  function setPage(page) {
    if (!canAccessPage(page)) {
      showToast('Tu cuenta no tiene permiso para abrir este módulo.');
      return;
    }
    currentPage = page;
    searchTerm = '';
    document.getElementById('globalSearch').value = '';
    document.querySelectorAll('.nav-link').forEach((link) => link.classList.toggle('active', link.dataset.page === page));
    updateHeader();
    renderPage();
    closeSidebar();
    content.focus({ preventScroll: true });
  }

  function heading(eyebrow, title, subtitle, actions = '') {
    return `<div class="page-heading"><div><div class="eyebrow">${eyebrow}</div><h1>${title}</h1><p>${subtitle}</p></div><div class="heading-actions">${actions}</div></div>`;
  }

  function panelTitle(title, subtitle, link = '') {
    return `<div class="panel-heading"><div><h2>${title}</h2><p>${subtitle}</p></div>${link}</div>`;
  }

  function statCard(label, value, icon, foot) {
    return `<article class="stat-card"><div class="stat-top"><span>${label}</span><span class="stat-icon">${icon}</span></div><div class="stat-value">${value}</div><div class="stat-foot">${foot}</div></article>`;
  }

  function statusClass(status) {
    return String(status).toLocaleLowerCase('es').replace(/\s+/g, '-');
  }

  function statusPill(status) {
    return `<span class="status status-${statusClass(status)}">${escapeHtml(status)}</span>`;
  }

  function renderSalesChart(compact = false) {
    const values = db.sales.map((item) => Number(item.amount) || 0);
    const max = Math.max(...values, 1) * 1.18;
    const width = 620;
    const height = compact ? 175 : 220;
    const left = 30;
    const right = 12;
    const top = 12;
    const bottom = 28;
    const usableW = width - left - right;
    const usableH = height - top - bottom;
    const points = values.map((value, index) => ({
      x: left + (values.length === 1 ? 0 : (index * usableW) / (values.length - 1)),
      y: top + usableH - (value / max) * usableH,
      value,
      day: db.sales[index].day
    }));
    const line = points.map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x.toFixed(1)} ${point.y.toFixed(1)}`).join(' ');
    const area = `${line} L ${points[points.length - 1].x} ${top + usableH} L ${points[0].x} ${top + usableH} Z`;
    const grid = [0.25, 0.5, 0.75].map((fraction) => {
      const y = top + usableH * fraction;
      return `<line class="chart-gridline" x1="${left}" y1="${y}" x2="${width - right}" y2="${y}" />`;
    }).join('');
    const dots = points.map((point) => `<circle class="chart-point" cx="${point.x}" cy="${point.y}" r="3.7"><title>${point.day}: ${money(point.value)}</title></circle>`).join('');
    const labels = points.map((point) => `<text class="chart-label" x="${point.x}" y="${height - 5}" text-anchor="middle">${escapeHtml(point.day)}</text>`).join('');
    return `<svg class="sales-chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="Gráfico de ventas de los últimos siete días"><defs><linearGradient id="chartFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stop-color="#c8ad7b" stop-opacity=".28"/><stop offset="100%" stop-color="#c8ad7b" stop-opacity="0"/></linearGradient></defs>${grid}<path class="chart-area" d="${area}"/><path class="chart-line" d="${line}"/>${dots}${labels}</svg>`;
  }

  function renderDashboard() {
    const totalSales = db.sales.reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const todaySales = todaySalesAmount();
    const ordersToday = db.orders.filter((order) => order.date === localDateKey()).length;
    const activeOrders = db.orders.filter((order) => !['Completado', 'Cancelado'].includes(order.status)).length;
    const lowStock = db.inventory.filter((item) => item.stock <= item.min).length;
    const popular = [...db.dishes].filter((dish) => dish.category !== 'Bebidas').sort((a, b) => b.orders - a.orders).slice(0, 4);
    const visibleOrders = db.orders.filter((order) => matchesSearch(order.id, order.customer, order.status)).slice(0, 5);
    const stockItems = db.inventory.filter((item) => item.stock <= item.min).slice(0, 4);
    const bestRows = popular.map((dish) => `<div class="dish-row">${imageElement(dish.image, dish.name, 'dish-thumb-image', dish.category)}<div class="dish-meta"><strong>${escapeHtml(dish.name)}</strong><span>${escapeHtml(dish.category)} · ${dish.orders} pedidos</span></div><div class="dish-amount">${money(dish.price)}</div></div>`).join('') || '<div class="empty-state compact-empty">Aún no hay platos destacados.</div>';
    const orderRows = visibleOrders.map((order) => `<tr><td><span class="order-id">${escapeHtml(order.id)}</span></td><td><strong>${escapeHtml(order.customer)}</strong></td><td>${escapeHtml(order.time)}</td><td>${money(order.total)}</td><td>${statusPill(order.status)}</td></tr>`).join('');
    const stockRows = stockItems.length ? stockItems.map((item) => {
      const percent = Math.min(100, Math.max(5, (item.stock / Math.max(item.min * 2, 1)) * 100));
      return `<div class="stock-item"><strong>${escapeHtml(item.name)}</strong><span>${item.stock} ${escapeHtml(item.unit)} / mín. ${item.min}</span><div class="stock-track"><div class="stock-fill" style="width:${percent}%"></div></div></div>`;
    }).join('') : '<div class="empty-state">No hay productos por debajo del mínimo.</div>';

    content.innerHTML = `
      ${heading('RESUMEN GENERAL', 'Buenos días, equipo D’Raffi', 'Este es el resumen de actividad de tu restaurante.', '<button class="btn btn-secondary" data-action="export"><span>⇩</span> Exportar</button><button class="btn btn-primary" data-action="new-order"><span>＋</span> Nuevo pedido</button>')}
      <section class="stats-grid">
        ${statCard('VENTAS DEL DÍA', money(todaySales), '↗', '<span class="positive">Importe registrado hoy</span>')}
        ${statCard('PEDIDOS REGISTRADOS', String(ordersToday), '▤', 'Pedidos ingresados hoy')}
        ${statCard('PEDIDOS EN CURSO', String(activeOrders), '◷', 'Pedidos que requieren atención')}
        ${statCard('ALERTAS DE INVENTARIO', String(lowStock), '⚑', lowStock ? '<span class="negative">Revisar existencias</span>' : '<span class="positive">Todo en orden</span>')}
      </section>
      <section class="dashboard-grid">
        <article class="panel">
          ${panelTitle('Resumen de ventas', 'Rendimiento de los últimos siete días', '<button class="panel-link" data-page="ventas">Ver reporte →</button>')}
          <div class="chart-summary"><strong>${money(totalSales)}</strong><span>${totalSales > 0 ? 'Ventas registradas' : 'Sin ventas registradas'}</span></div>
          <div class="chart-wrap">${renderSalesChart(true)}</div>
          <div class="chart-legend"><span><i class="legend-dot"></i>Ventas registradas</span><span>Últimos 7 días</span></div>
        </article>
        <article class="panel">
          ${panelTitle('Platos más solicitados', 'Los favoritos de tus clientes', '<button class="panel-link" data-page="platos">Ver menú →</button>')}
          <div class="dish-ranking">${bestRows}</div>
        </article>
      </section>
      <section class="bottom-grid">
        <article class="panel">
          ${panelTitle('Pedidos recientes', 'Actividad más reciente en el restaurante', '<button class="panel-link" data-page="pedidos">Ver todos →</button>')}
          <div class="table-wrap"><table><thead><tr><th>N.º pedido</th><th>Cliente</th><th>Hora</th><th>Total</th><th>Estado</th></tr></thead><tbody>${orderRows || '<tr><td colspan="5" class="empty-state">Todavía no hay pedidos registrados.</td></tr>'}</tbody></table></div>
        </article>
        <article class="panel">
          ${panelTitle('Atención al inventario', 'Productos que necesitan reposición', '<button class="panel-link" data-page="inventario">Ver stock →</button>')}
          <div class="stock-list">${stockRows}</div>
          ${lowStock ? `<div class="low-stock-note"><b>!</b><span>Tienes <strong>${lowStock}</strong> productos en nivel bajo. Revisa las existencias.</span></div>` : ''}
        </article>
      </section>`;
  }

  function renderOrders() {
    const rows = db.orders.filter((order) => matchesSearch(order.id, order.customer, order.items, order.status, order.payment));
    const htmlRows = rows.map((order) => `<tr>
      <td><span class="order-id">${escapeHtml(order.id)}</span></td><td><strong>${escapeHtml(order.customer)}</strong></td><td>${escapeHtml(order.items)}</td><td>${escapeHtml(order.time)}</td><td>${money(order.total)}</td><td>${statusPill(order.status)}</td><td>${isAdministrator() ? `<div class="table-actions"><button class="table-action" title="Avanzar estado" aria-label="Avanzar estado de ${escapeHtml(order.id)}" data-action="advance-order" data-id="${escapeHtml(order.id)}">✓</button><button class="table-action" title="Eliminar" aria-label="Eliminar ${escapeHtml(order.id)}" data-action="delete-order" data-id="${escapeHtml(order.id)}">×</button></div>` : '<span class="readonly-note">Consulta</span>'}</td>
    </tr>`).join('');
    const orderActions = isAdministrator() ? '<button class="btn btn-secondary" data-action="export">⇩ Exportar</button><button class="btn btn-primary" data-action="new-order">＋ Nuevo pedido</button>' : '<button class="btn btn-primary" data-action="new-order">＋ Nuevo pedido</button>';
    content.innerHTML = `${heading('OPERACIÓN', 'Gestión de pedidos', isAdministrator() ? 'Registra y supervisa los pedidos de tus clientes.' : 'Registra pedidos y consulta su estado.', orderActions)}
      <div class="toolbar"><label class="field-search"><span>⌕</span><input id="moduleSearch" type="search" placeholder="Buscar pedido o cliente..." value="${escapeHtml(searchTerm)}" aria-label="Buscar pedido" /></label><select class="select-control" id="orderStatusFilter"><option value="">Todos los estados</option><option>Pendiente</option><option>En preparación</option><option>Completado</option><option>Cancelado</option></select></div>
      <article class="panel data-panel">${panelTitle('Listado de pedidos', `${rows.length} pedidos encontrados`)}<div class="table-wrap"><table><thead><tr><th>N.º pedido</th><th>Cliente</th><th>Detalle</th><th>Hora</th><th>Total</th><th>Estado</th><th>Acciones</th></tr></thead><tbody id="ordersTbody">${htmlRows || '<tr><td colspan="7" class="empty-state">No se encontraron pedidos.</td></tr>'}</tbody></table></div></article>`;
    const filter = document.getElementById('orderStatusFilter');
    if (filter) filter.addEventListener('change', () => {
      document.querySelectorAll('#ordersTbody tr').forEach((row) => {
        row.hidden = !!filter.value && !row.querySelector('.status')?.textContent.includes(filter.value);
      });
    });
    bindModuleSearch();
  }

  function renderDishes() {
    const categories = ['Entradas', 'Segundos', 'Bebidas'];
    const sections = categories.map((category) => {
      const dishes = db.dishes.filter((dish) => dish.category === category && matchesSearch(dish.name, dish.category));
      if (!dishes.length) return '';
      const cards = dishes.map((dish) => `<article class="dish-card">
        <div class="dish-card-image">${imageElement(dish.image, `Imagen referencial de ${dish.name}`, '', dish.category)}<span class="dish-image-tag">${escapeHtml(dish.category)}</span></div>
        <div class="dish-card-body"><div class="category-label">${escapeHtml(dish.category)}</div><h3>${escapeHtml(dish.name)}</h3><div>${dish.available ? '<span class="status status-activo">Disponible</span>' : '<span class="status status-inactivo">No disponible</span>'}</div><div class="dish-card-bottom"><span class="dish-price">${money(dish.price)}</span><span class="dish-sales">${dish.orders} pedidos</span></div>${isAdministrator() ? `<div class="dish-card-bottom dish-card-actions"><button class="panel-link" data-action="edit-dish" data-id="${dish.id}">Editar</button><button class="panel-link" data-action="toggle-dish" data-id="${dish.id}">${dish.available ? 'Desactivar' : 'Activar'}</button><button class="panel-link" data-action="delete-dish" data-id="${dish.id}">Eliminar</button></div>` : ''}</div>
      </article>`).join('');
      const note = category === 'Entradas' ? 'Precios referenciales entre S/ 5.00 y S/ 8.00' : category === 'Segundos' ? 'Precios referenciales entre S/ 10.00 y S/ 15.00' : 'Inca Kola de 500 ml, 1 litro y 1.5 litros; bebidas naturales entre S/ 5.00 y S/ 10.00';
      return `<section class="menu-category"><div class="menu-category-heading"><div><span class="eyebrow">CARTA D’RAFFI</span><h2>${category}</h2><p>${note}</p></div><span class="menu-count">${dishes.length} opciones</span></div><div class="cards-grid">${cards}</div></section>`;
    }).join('');
    const dishHeadingAction = isAdministrator() ? '<button class="btn btn-primary" data-action="new-dish">＋ Agregar producto</button>' : '';
    const dishDescription = isAdministrator() ? 'Entradas, segundos y bebidas organizados para tomar pedidos con facilidad.' : 'Consulta la carta y los precios disponibles para registrar los pedidos.';
    content.innerHTML = `${heading('CARTA DEL RESTAURANTE', 'Platos y bebidas', dishDescription, dishHeadingAction)}
      <div class="toolbar"><label class="field-search"><span>⌕</span><input id="moduleSearch" type="search" placeholder="Buscar producto o categoría..." value="${escapeHtml(searchTerm)}" aria-label="Buscar producto" /></label></div>
      ${sections || '<div class="panel empty-state">No se encontraron productos en la carta.</div>'}`;
    bindModuleSearch();
  }

  function renderInventory() {
    const items = db.inventory.filter((item) => matchesSearch(item.name, item.category));
    const low = db.inventory.filter((item) => item.stock <= item.min).length;
    const total = db.inventory.length;
    const rows = items.map((item) => `<tr><td><strong>${escapeHtml(item.name)}</strong></td><td>${escapeHtml(item.category)}</td><td>${item.stock} ${escapeHtml(item.unit)}</td><td>${item.min} ${escapeHtml(item.unit)}</td><td><span class="stock-level ${item.stock <= item.min ? 'low' : 'normal'}">${item.stock <= item.min ? 'Stock bajo' : 'Normal'}</span></td><td><div class="table-actions"><button class="table-action" title="Actualizar stock" aria-label="Actualizar stock de ${escapeHtml(item.name)}" data-action="adjust-stock" data-id="${item.id}">＋</button><button class="table-action" title="Eliminar" aria-label="Eliminar ${escapeHtml(item.name)}" data-action="delete-inventory" data-id="${item.id}">×</button></div></td></tr>`).join('');
    content.innerHTML = `${heading('CONTROL DE EXISTENCIAS', 'Inventario', 'Controla los insumos y evita quedarte sin productos esenciales.', '<button class="btn btn-primary" data-action="new-inventory">＋ Añadir producto</button>')}
      <section class="inventory-summary"><div class="summary-chip"><span>Productos registrados</span><strong>${total}</strong></div><div class="summary-chip"><span>Necesitan reposición</span><strong>${low}</strong></div><div class="summary-chip"><span>En nivel adecuado</span><strong>${total - low}</strong></div></section>
      <div class="toolbar"><label class="field-search"><span>⌕</span><input id="moduleSearch" type="search" placeholder="Buscar insumo..." value="${escapeHtml(searchTerm)}" aria-label="Buscar insumo" /></label><button class="btn btn-secondary" data-action="export">⇩ Exportar</button></div>
      <article class="panel data-panel">${panelTitle('Existencias de almacén', `${items.length} productos registrados`)}<div class="table-wrap"><table><thead><tr><th>Producto</th><th>Categoría</th><th>Existencia</th><th>Stock mínimo</th><th>Estado</th><th>Acciones</th></tr></thead><tbody>${rows || '<tr><td colspan="6" class="empty-state">No se encontraron productos.</td></tr>'}</tbody></table></div></article>`;
    bindModuleSearch();
  }

  function renderSales() {
    const total = db.sales.reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const todayTotal = todaySalesAmount();
    const average = total / Math.max(db.sales.length, 1);
    const rows = db.sales.map((item) => `<tr><td><strong>${escapeHtml(item.day)}</strong><small class="sales-date">${escapeHtml(item.date || '')}</small></td><td>${money(item.amount)}</td><td>${Number(item.amount) > 0 ? '<span class="status status-activo">Registrado</span>' : '<span class="status status-inactivo">Sin ventas</span>'}</td></tr>`).join('');
    const bestDay = total > 0 ? [...db.sales].sort((a,b) => b.amount-a.amount)[0]?.day : '—';
    content.innerHTML = `${heading('RESULTADOS DEL NEGOCIO', 'Reporte de ventas', 'Consulta las ventas registradas a partir de los pedidos ingresados.', '<button class="btn btn-secondary" data-action="export">⇩ Exportar reporte</button>')}
      <section class="sales-kpis"><div class="summary-chip"><span>Ventas de hoy</span><strong>${money(todayTotal)}</strong></div><div class="summary-chip"><span>Ventas de los últimos 7 días</span><strong>${money(total)}</strong></div><div class="summary-chip"><span>Promedio diario</span><strong>${money(average)}</strong></div></section>
      <section class="sales-overview"><article class="panel">${panelTitle('Ventas de la semana', 'Evolución diaria de ingresos')}<div class="chart-summary"><strong>${money(total)}</strong><span>${total > 0 ? 'Acumulado registrado' : 'El registro comienza en cero'}</span></div><div class="chart-wrap">${renderSalesChart(false)}</div></article><aside class="sales-side-card"><span>Promedio diario</span><strong>${money(average)}</strong><small>● Basado en ${db.sales.length} días registrados</small><span style="margin-top:24px">Día con mayores ventas</span><strong style="font-size:21px;margin-top:7px">${escapeHtml(bestDay)}</strong></aside></section>
      <article class="panel data-panel">${panelTitle('Detalle de ventas', 'Resumen de los últimos siete días')}<div class="table-wrap"><table><thead><tr><th>Día</th><th>Total vendido</th><th>Estado</th></tr></thead><tbody>${rows}</tbody></table></div></article>`;
  }

  function renderUsers() {
    const users = db.users.filter((user) => matchesSearch(user.name, user.email, user.role));
    const rows = users.map((user) => `<tr><td><div class="user-cell"><div class="user-avatar">${escapeHtml(initials(user.name))}</div><strong>${escapeHtml(user.name)}</strong></div></td><td>${escapeHtml(user.email)}</td><td>${escapeHtml(user.role)}</td><td>${statusPill(user.active ? 'Activo' : 'Inactivo')}</td><td><div class="table-actions"><button class="table-action" title="Cambiar estado" aria-label="Cambiar estado de ${escapeHtml(user.name)}" data-action="toggle-user" data-id="${user.id}">${user.active ? '−' : '＋'}</button><button class="table-action" title="Eliminar" aria-label="Eliminar ${escapeHtml(user.name)}" data-action="delete-user" data-id="${user.id}">×</button></div></td></tr>`).join('');
    content.innerHTML = `${heading('EQUIPO DE TRABAJO', 'Usuarios y accesos', 'Administra las cuentas y los roles del personal del restaurante.', '<button class="btn btn-primary" data-action="new-user">＋ Agregar usuario</button>')}
      <div class="toolbar"><label class="field-search"><span>⌕</span><input id="moduleSearch" type="search" placeholder="Buscar por nombre, correo o rol..." value="${escapeHtml(searchTerm)}" aria-label="Buscar usuario" /></label></div>
      <article class="panel data-panel">${panelTitle('Personal registrado', `${users.length} usuarios`)}<div class="table-wrap"><table><thead><tr><th>Nombre</th><th>Correo</th><th>Rol</th><th>Estado</th><th>Acciones</th></tr></thead><tbody>${rows || '<tr><td colspan="5" class="empty-state">No se encontraron usuarios.</td></tr>'}</tbody></table></div></article>`;
    bindModuleSearch();
  }

  function bindModuleSearch() {
    const input = document.getElementById('moduleSearch');
    if (!input) return;
    input.addEventListener('input', () => {
      const cursor = input.selectionStart;
      searchTerm = input.value;
      // Filtrado sin reconstruir el campo, para mantener el cursor al escribir.
      const rows = content.querySelectorAll('tbody tr');
      if (rows.length) {
        rows.forEach((row) => { row.hidden = !row.textContent.toLocaleLowerCase('es').includes(searchTerm.toLocaleLowerCase('es')); });
      } else {
        content.querySelectorAll('.dish-card').forEach((card) => { card.hidden = !card.textContent.toLocaleLowerCase('es').includes(searchTerm.toLocaleLowerCase('es')); });
      }
      input.setSelectionRange(cursor, cursor);
    });
  }

  function renderPage() {
    if (!currentUser) return;
    if (!canAccessPage(currentPage)) currentPage = currentUser.role === 'Mesera' ? 'pedidos' : 'dashboard';
    updateHeader();
    const renderers = { dashboard: renderDashboard, pedidos: renderOrders, platos: renderDishes, inventario: renderInventory, ventas: renderSales, usuarios: renderUsers };
    (renderers[currentPage] || renderDashboard)();
  }

  function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    toastRegion.appendChild(toast);
    window.setTimeout(() => toast.remove(), 3000);
  }

  function closeModal() { modalRoot.innerHTML = ''; }

  function openModal(title, description, formId, fields, submitText = 'Guardar') {
    const fieldHtml = fields.map((field) => {
      const options = field.options ? field.options.map((option) => { const value = option.value ?? option; const selected = field.value !== undefined && String(value) === String(field.value) ? 'selected' : ''; return `<option value="${escapeHtml(value)}" ${selected}>${escapeHtml(option.label ?? option)}</option>`; }).join('') : '';
      const control = field.type === 'select'
        ? `<select id="${field.name}" name="${field.name}" ${field.required === false ? '' : 'required'}>${options}</select>`
        : `<input id="${field.name}" name="${field.name}" type="${field.type || 'text'}" ${field.min !== undefined ? `min="${field.min}"` : ''} ${field.step ? `step="${field.step}"` : ''} value="${escapeHtml(field.value ?? '')}" placeholder="${escapeHtml(field.placeholder || '')}" ${field.required === false ? '' : 'required'} />`;
      return `<div class="form-field ${field.full ? 'full' : ''}"><label for="${field.name}">${field.label}</label>${control}</div>`;
    }).join('');
    modalRoot.innerHTML = `<div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="modalTitle"><div class="modal-heading"><div><h2 id="modalTitle">${title}</h2><p>${description}</p></div><button class="modal-close" type="button" data-action="close-modal" aria-label="Cerrar">×</button></div><form id="${formId}"><div class="form-grid">${fieldHtml}</div><div class="form-actions"><button class="btn btn-secondary" type="button" data-action="close-modal">Cancelar</button><button class="btn btn-primary" type="submit">${submitText}</button></div></form></div>`;
    modalRoot.querySelector('input, select')?.focus();
  }

  function newOrderModal() {
    orderDraft = [];
    const categoryOrder = ['Entradas', 'Segundos', 'Bebidas'];
    const options = categoryOrder.map((category) => {
      const products = db.dishes.filter((dish) => dish.available && dish.category === category);
      return products.length ? `<optgroup label="${category}">${products.map((dish) => `<option value="${dish.id}">${escapeHtml(dish.name)} — ${money(dish.price)}</option>`).join('')}</optgroup>` : '';
    }).join('');
    modalRoot.innerHTML = `<div class="modal-card modal-card-order" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
      <div class="modal-heading"><div><h2 id="modalTitle">Registrar pedido</h2><p>Agrega una o varias entradas, segundos y bebidas. El total se calcula automáticamente.</p></div><button class="modal-close" type="button" data-action="close-modal" aria-label="Cerrar">×</button></div>
      <form id="orderForm">
        <div class="form-field full order-customer-field"><label for="orderCustomer">Nombre del cliente</label><input id="orderCustomer" name="customer" type="text" placeholder="Ej. Andrea Castillo" required></div>
        <div class="order-product-adder"><div class="form-field"><label for="orderProductSelect">Selecciona un producto</label><select id="orderProductSelect" ${options ? 'required' : 'disabled'}>${options || '<option>No hay productos disponibles</option>'}</select></div><div class="form-field order-qty-field"><label for="orderItemQty">Cantidad</label><input id="orderItemQty" type="number" min="1" step="1" value="1"></div><button class="btn btn-secondary order-add-button" type="button" data-action="add-order-item">＋ Agregar</button></div>
        <div class="order-cart-wrap"><div class="order-cart-heading"><strong>Detalle del pedido</strong><span id="orderCartCount">0 productos</span></div><div id="orderCart" class="order-cart"><div class="order-cart-empty">Todavía no agregas productos al pedido.</div></div><div class="order-total-row"><span>Total del pedido</span><strong id="orderTotal">${money(0)}</strong></div></div>
        <div class="form-grid order-extra-fields"><div class="form-field"><label for="orderPayment">Método de pago</label><select id="orderPayment" name="payment" required><option>Efectivo</option><option>Yape</option><option>Tarjeta</option></select></div>${isAdministrator() ? `<div class="form-field"><label for="orderStatus">Estado del pedido</label><select id="orderStatus" name="status" required><option>Pendiente</option><option>En preparación</option><option>Completado</option></select></div>` : ''}</div>
        <div class="form-actions"><button class="btn btn-secondary" type="button" data-action="close-modal">Cancelar</button><button class="btn btn-primary" type="submit">Guardar pedido</button></div>
      </form>
    </div>`;
    renderOrderCart();
    modalRoot.querySelector('#orderCustomer')?.focus();
  }

  function renderOrderCart() {
    const cart = modalRoot.querySelector('#orderCart');
    if (!cart) return;
    const count = orderDraft.reduce((sum, item) => sum + item.quantity, 0);
    const total = orderDraft.reduce((sum, item) => sum + item.price * item.quantity, 0);
    modalRoot.querySelector('#orderCartCount').textContent = `${count} ${count === 1 ? 'producto' : 'productos'}`;
    modalRoot.querySelector('#orderTotal').textContent = money(total);
    if (!orderDraft.length) {
      cart.innerHTML = '<div class="order-cart-empty">Todavía no agregas productos al pedido. Elige una opción arriba para comenzar.</div>';
      return;
    }
    cart.innerHTML = orderDraft.map((item) => `<div class="order-cart-item">
      ${imageElement(item.image, item.name, 'order-cart-image', item.category)}
      <div class="order-cart-product"><strong>${escapeHtml(item.name)}</strong><span>${money(item.price)} c/u</span></div>
      <div class="quantity-control"><button type="button" data-action="cart-minus" data-id="${item.id}" aria-label="Restar">−</button><span>${item.quantity}</span><button type="button" data-action="cart-plus" data-id="${item.id}" aria-label="Sumar">＋</button></div>
      <strong class="order-line-total">${money(item.price * item.quantity)}</strong>
      <button type="button" class="cart-remove" data-action="cart-remove" data-id="${item.id}" aria-label="Quitar ${escapeHtml(item.name)}">×</button>
    </div>`).join('');
  }

  function newDishModal() {
    openModal('Agregar plato', 'Registra una nueva opción para la carta del restaurante.', 'dishForm', [
      { name: 'name', label: 'Nombre del plato', placeholder: 'Ej. Tallarines verdes', full: true },
      { name: 'category', label: 'Categoría', type: 'select', options: ['Entradas', 'Segundos', 'Bebidas'] },
      { name: 'price', label: 'Precio (S/)', type: 'number', min: 0.1, step: '0.50' }
    ]);
  }

  function editDishModal(id) {
    const dish = db.dishes.find((entry) => entry.id === Number(id));
    if (!dish) return;
    openModal('Editar producto', 'Actualiza el nombre, la categoría o el precio de este producto.', 'dishEditForm', [
      { name: 'name', label: 'Nombre del producto', value: dish.name, full: true },
      { name: 'category', label: 'Categoría', type: 'select', value: dish.category, options: ['Entradas', 'Segundos', 'Bebidas'] },
      { name: 'price', label: 'Precio (S/)', type: 'number', value: dish.price, min: 0.1, step: '0.50' }
    ], 'Guardar cambios');
    modalRoot.querySelector('#dishEditForm').dataset.id = String(dish.id);
  }

  function newInventoryModal() {
    openModal('Añadir producto', 'Registra un insumo para controlar sus existencias.', 'inventoryForm', [
      { name: 'name', label: 'Nombre del producto', placeholder: 'Ej. Tomate', full: true },
      { name: 'category', label: 'Categoría', type: 'select', options: ['Abarrotes', 'Carnes', 'Verduras', 'Pescados', 'Bebidas', 'Lácteos', 'Otros'] },
      { name: 'stock', label: 'Existencia actual', type: 'number', min: 0, step: 0.1 },
      { name: 'min', label: 'Stock mínimo', type: 'number', min: 0, step: 0.1 },
      { name: 'unit', label: 'Unidad', type: 'select', options: ['kg', 'L', 'und.', 'paquete', 'caja'] }
    ]);
  }

  function newUserModal() {
    openModal('Agregar usuario', 'Crea un registro para un integrante del equipo.', 'userForm', [
      { name: 'name', label: 'Nombre completo', placeholder: 'Ej. Andrea Castillo', full: true },
      { name: 'email', label: 'Correo electrónico', type: 'email', placeholder: 'nombre@draffi.pe', full: true },
      { name: 'role', label: 'Rol', type: 'select', options: ['Administrador', 'Mesera'] }
    ]);
  }

  function adjustStockModal(id) {
    const item = db.inventory.find((entry) => entry.id === Number(id));
    if (!item) return;
    openModal('Actualizar existencias', `Stock actual de ${escapeHtml(item.name)}: ${item.stock} ${escapeHtml(item.unit)}.`, 'stockForm', [
      { name: 'amount', label: 'Cantidad que se agrega', type: 'number', min: 0.1, step: 0.1, placeholder: 'Ej. 5' }
    ], 'Actualizar');
    modalRoot.querySelector('#stockForm').dataset.id = String(item.id);
  }

  function nextOrderStatus(status) {
    return ({ 'Pendiente': 'En preparación', 'En preparación': 'Completado', 'Completado': 'Completado', 'Cancelado': 'Cancelado' })[status] || 'Pendiente';
  }

  function removeById(key, id, label) {
    const item = db[key].find((entry) => String(entry.id) === String(id));
    if (!item) return;
    if (!window.confirm(`¿Deseas eliminar ${label}?`)) return;
    db[key] = db[key].filter((entry) => String(entry.id) !== String(id));
    saveData(); renderPage(); showToast('Registro eliminado correctamente.');
  }

  function exportCurrent() {
    if (!isAdministrator()) { showToast('La exportación está disponible solo para la administradora.'); return; }
    let headers = [];
    let rows = [];
    if (currentPage === 'pedidos' || currentPage === 'dashboard') {
      headers = ['Pedido', 'Cliente', 'Detalle', 'Hora', 'Total', 'Estado', 'Pago'];
      rows = db.orders.map((o) => [o.id, o.customer, o.items, o.time, o.total, o.status, o.payment]);
    } else if (currentPage === 'platos') {
      headers = ['Plato', 'Categoría', 'Precio', 'Pedidos', 'Disponible'];
      rows = db.dishes.map((d) => [d.name, d.category, d.price, d.orders, d.available ? 'Sí' : 'No']);
    } else if (currentPage === 'inventario') {
      headers = ['Producto', 'Categoría', 'Stock', 'Mínimo', 'Unidad'];
      rows = db.inventory.map((i) => [i.name, i.category, i.stock, i.min, i.unit]);
    } else if (currentPage === 'ventas') {
      headers = ['Día', 'Ventas'];
      rows = db.sales.map((s) => [s.day, s.amount]);
    } else if (currentPage === 'usuarios') {
      headers = ['Nombre', 'Correo', 'Rol', 'Activo'];
      rows = db.users.map((u) => [u.name, u.email, u.role, u.active ? 'Sí' : 'No']);
    }
    const csv = [headers, ...rows].map((row) => row.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(';')).join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `draffi-${currentPage}-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(anchor); anchor.click(); anchor.remove(); URL.revokeObjectURL(url);
    showToast('Reporte exportado en formato CSV.');
  }

  document.addEventListener('click', (event) => {
    const pageButton = event.target.closest('[data-page]');
    if (pageButton) { setPage(pageButton.dataset.page); return; }

    const actionButton = event.target.closest('[data-action]');
    if (!actionButton) return;
    const { action, id } = actionButton.dataset;
    if (!currentUser) return;
    const administratorOnlyActions = new Set(['new-dish', 'edit-dish', 'toggle-dish', 'delete-dish', 'new-inventory', 'adjust-stock', 'delete-inventory', 'new-user', 'toggle-user', 'delete-user', 'advance-order', 'delete-order', 'export']);
    if (administratorOnlyActions.has(action) && !isAdministrator()) {
      showToast('Esta acción está disponible solo para la administradora.');
      return;
    }

    switch (action) {
      case 'new-order': newOrderModal(); break;
      case 'add-order-item': {
        const productId = Number(modalRoot.querySelector('#orderProductSelect')?.value);
        const quantity = Math.floor(Number(modalRoot.querySelector('#orderItemQty')?.value) || 0);
        const dish = db.dishes.find((entry) => entry.id === productId && entry.available);
        if (!dish || quantity < 1) { showToast('Selecciona un producto y una cantidad válida.'); break; }
        const existing = orderDraft.find((item) => item.id === dish.id);
        if (existing) existing.quantity += quantity;
        else orderDraft.push({ id: dish.id, name: dish.name, category: dish.category, price: Number(dish.price), quantity, image: dish.image || imageForCategory(dish.category) });
        if (modalRoot.querySelector('#orderItemQty')) modalRoot.querySelector('#orderItemQty').value = '1';
        renderOrderCart();
        break;
      }
      case 'cart-plus': {
        const line = orderDraft.find((item) => item.id === Number(id));
        if (line) line.quantity += 1;
        renderOrderCart();
        break;
      }
      case 'cart-minus': {
        const line = orderDraft.find((item) => item.id === Number(id));
        if (line) { line.quantity -= 1; if (line.quantity <= 0) orderDraft = orderDraft.filter((item) => item.id !== line.id); }
        renderOrderCart();
        break;
      }
      case 'cart-remove':
        orderDraft = orderDraft.filter((item) => item.id !== Number(id));
        renderOrderCart();
        break;
      case 'new-dish': newDishModal(); break;
      case 'edit-dish': editDishModal(id); break;
      case 'new-inventory': newInventoryModal(); break;
      case 'new-user': newUserModal(); break;
      case 'close-modal': closeModal(); break;
      case 'export': exportCurrent(); break;
      case 'advance-order': {
        const order = db.orders.find((entry) => entry.id === id);
        if (order) { order.status = nextOrderStatus(order.status); saveData(); renderPage(); showToast(`Pedido ${id}: ${order.status.toLocaleLowerCase('es')}.`); }
        break;
      }
      case 'delete-order': removeById('orders', id, `el pedido ${id}`); break;
      case 'toggle-dish': {
        const dish = db.dishes.find((entry) => entry.id === Number(id));
        if (dish) { dish.available = !dish.available; saveData(); renderPage(); showToast('Disponibilidad actualizada.'); }
        break;
      }
      case 'delete-dish': removeById('dishes', id, 'este plato'); break;
      case 'adjust-stock': adjustStockModal(id); break;
      case 'delete-inventory': removeById('inventory', id, 'este producto'); break;
      case 'toggle-user': {
        const user = db.users.find((entry) => entry.id === Number(id));
        if (user) { user.active = !user.active; saveData(); renderPage(); showToast('Estado del usuario actualizado.'); }
        break;
      }
      case 'delete-user': removeById('users', id, 'este usuario'); break;
      default: break;
    }
  });

  modalRoot.addEventListener('submit', (event) => {
    event.preventDefault();
    const form = event.target;
    const values = Object.fromEntries(new FormData(form).entries());
    if (!currentUser) return;
    if (form.id !== 'orderForm' && !isAdministrator()) {
      closeModal();
      showToast('Tu cuenta no tiene permiso para realizar esa acción.');
      return;
    }

    if (form.id === 'orderForm') {
      if (!orderDraft.length) return showToast('Agrega al menos un producto al pedido.');
      const customer = String(values.customer || '').trim();
      if (!customer) return showToast('Escribe el nombre del cliente.');
      const total = orderDraft.reduce((sum, item) => sum + item.price * item.quantity, 0);
      const count = orderDraft.reduce((sum, item) => sum + item.quantity, 0);
      const detail = orderDraft.map((item) => `${item.name} × ${item.quantity}`).join(', ');
      const nextNumber = Math.max(0, ...db.orders.map((order) => Number(order.id.replace(/\D/g, '')) || 0)) + 1;
      const lines = clone(orderDraft);
      db.orders.unshift({
        id: `DR-${String(nextNumber).padStart(4, '0')}`,
        customer,
        items: detail,
        lines,
        count,
        date: localDateKey(),
        time: new Intl.DateTimeFormat('es-PE', { hour: '2-digit', minute: '2-digit' }).format(new Date()),
        total,
        status: isAdministrator() ? values.status : 'Pendiente',
        payment: values.payment
      });
      orderDraft.forEach((line) => {
        const dish = db.dishes.find((entry) => entry.id === line.id);
        if (dish) dish.orders = Number(dish.orders || 0) + line.quantity;
      });
      recordSale(total);
      orderDraft = [];
      closeModal(); saveData(); renderPage(); showToast('El pedido se registró correctamente.');
    } else if (form.id === 'dishForm') {
      db.dishes.push({ id: Math.max(0, ...db.dishes.map((item) => item.id)) + 1, name: values.name.trim(), category: values.category, price: Number(values.price), orders: 0, available: true, image: imageForCategory(values.category) });
      closeModal(); saveData(); renderPage(); showToast('El producto se agregó a la carta.');
    } else if (form.id === 'dishEditForm') {
      const dish = db.dishes.find((entry) => entry.id === Number(form.dataset.id));
      if (dish) {
        dish.name = values.name.trim();
        dish.category = values.category;
        dish.price = Number(values.price);
        dish.image = imageForCategory(values.category);
        closeModal(); saveData(); renderPage(); showToast('Los datos del producto se actualizaron.');
      }
    } else if (form.id === 'inventoryForm') {
      db.inventory.push({ id: Math.max(0, ...db.inventory.map((item) => item.id)) + 1, name: values.name.trim(), category: values.category, stock: Number(values.stock), min: Number(values.min), unit: values.unit });
      closeModal(); saveData(); renderPage(); showToast('Producto agregado al inventario.');
    } else if (form.id === 'userForm') {
      db.users.push({ id: Math.max(0, ...db.users.map((item) => item.id)) + 1, name: values.name.trim(), email: values.email.trim(), role: values.role, active: true });
      closeModal(); saveData(); renderPage(); showToast('Usuario agregado correctamente.');
    } else if (form.id === 'stockForm') {
      const item = db.inventory.find((entry) => entry.id === Number(form.dataset.id));
      const amount = Number(values.amount);
      if (item && amount > 0) { item.stock += amount; closeModal(); saveData(); renderPage(); showToast('Existencias actualizadas.'); }
    }
  });

  document.getElementById('globalSearch').addEventListener('input', (event) => {
    searchTerm = event.target.value;
    renderPage();
  });
  document.getElementById('menuToggle').addEventListener('click', () => { sidebar.classList.add('open'); overlay.classList.add('show'); });
  document.getElementById('sidebarClose').addEventListener('click', closeSidebar);
  overlay.addEventListener('click', closeSidebar);
  document.getElementById('notificationButton').addEventListener('click', () => showToast('No tienes notificaciones nuevas.'));
  document.getElementById('logoutButton').addEventListener('click', logout);
  document.getElementById('loginYear').textContent = new Date().getFullYear();
  loginForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const username = String(document.getElementById('loginUsername').value || '').trim().toLowerCase();
    const password = String(document.getElementById('loginPassword').value || '');
    const account = ACCOUNTS[username];
    if (!account || account.password !== password) {
      loginError.textContent = 'Usuario o contraseña incorrectos. Revisa tus datos e inténtalo otra vez.';
      document.getElementById('loginPassword').value = '';
      document.getElementById('loginPassword').focus();
      return;
    }
    currentUser = { username, ...account };
    sessionStorage.setItem('draffi_session_user', username);
    enterApplication();
  });

  function applyRoleNavigation() {
    document.querySelectorAll('.nav-link').forEach((link) => {
      link.hidden = !canAccessPage(link.dataset.page);
      link.classList.toggle('active', link.dataset.page === currentPage);
    });
    document.getElementById('notificationButton').hidden = currentUser?.role !== 'Administrador';
  }

  function enterApplication() {
    loginScreen.hidden = true;
    appShell.hidden = false;
    currentPage = currentUser.role === 'Mesera' ? 'pedidos' : 'dashboard';
    applyRoleNavigation();
    renderPage();
  }

  function logout() {
    sessionStorage.removeItem('draffi_session_user');
    currentUser = null;
    closeModal();
    appShell.hidden = true;
    loginScreen.hidden = false;
    loginError.textContent = '';
    loginForm.reset();
    document.getElementById('loginUsername').focus();
  }

  const restoredUsername = sessionStorage.getItem('draffi_session_user');
  if (restoredUsername && ACCOUNTS[restoredUsername]) {
    currentUser = { username: restoredUsername, ...ACCOUNTS[restoredUsername] };
    enterApplication();
  } else {
    loginScreen.hidden = false;
    appShell.hidden = true;
    document.getElementById('loginUsername').focus();
  }

  function closeSidebar() { sidebar.classList.remove('open'); overlay.classList.remove('show'); }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') { closeModal(); closeSidebar(); }
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault(); document.getElementById('globalSearch').focus();
    }
  });

})();
