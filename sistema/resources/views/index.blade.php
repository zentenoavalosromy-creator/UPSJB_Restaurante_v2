<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <base href="{{ rtrim(url('/'), '/') }}/" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="theme-color" content="#17251f" />
  <meta name="description" content="Panel de administración del restaurante D'RAFFI." />
  <title>D'RAFFI | Acceso y panel de administración</title>
  <link rel="icon" href="{{ asset('assets/favicon.svg') }}" type="image/svg+xml" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:wght@600;700&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="{{ asset('css/styles.css') }}" />
</head>
<body>
  <section class="login-screen" id="loginScreen">
    <div class="login-visual">
      <div class="login-visual-shade"></div>
      <div class="login-brand"><span class="login-brand-mark">D</span><span><strong>D’RAFFI</strong><small>RESTAURANTE</small></span></div>
      <div class="login-visual-copy"><span class="eyebrow">SABOR · SERVICIO · CALIDAD</span><h1>La buena atención<br>comienza aquí.</h1><p>Gestiona cada detalle de tu restaurante con orden y elegancia.</p></div>
      <span class="login-visual-footer">EXPERIENCIA D’RAFFI</span>
    </div>
    <div class="login-panel">
      <form class="login-form" id="loginForm" novalidate>
        <div class="login-emblem">D</div>
        <span class="eyebrow">BIENVENIDO A D’RAFFI</span>
        <h2>Iniciar sesión</h2>
        <p class="login-intro">Ingresa tus credenciales para acceder al panel de trabajo.</p>
        <div class="login-field"><label for="loginUsername">Usuario</label><input id="loginUsername" name="username" type="text" autocomplete="username" placeholder="Escribe tu usuario" required></div>
        <div class="login-field"><label for="loginPassword">Contraseña</label><input id="loginPassword" name="password" type="password" autocomplete="current-password" placeholder="Escribe tu contraseña" required></div>
        <p class="login-error" id="loginError" role="alert"></p>
        <button class="login-submit" type="submit">Ingresar al sistema <span>→</span></button>
        <div class="login-hint"><span>ACCESO DE PERSONAL</span><span>Usa la cuenta asignada por el restaurante.</span></div>
      </form>
      <div class="login-copyright">© <span id="loginYear"></span> D’RAFFI · Sistema de gestión</div>
    </div>
  </section>

  <div class="app-shell" id="appShell" hidden>
    <aside class="sidebar" id="sidebar">
      <div class="brand-lockup">
        <div class="brand-mark" aria-hidden="true">D</div>
        <div class="brand-copy">
          <span class="brand-name">D'RAFFI</span>
          <span class="brand-caption">RESTAURANTE</span>
        </div>
        <button class="icon-button sidebar-close" id="sidebarClose" aria-label="Cerrar menú">×</button>
      </div>

      <div class="sidebar-label">MENÚ PRINCIPAL</div>
      <nav class="main-nav" aria-label="Navegación principal">
        <button class="nav-link active" data-page="dashboard"><span class="nav-icon">◫</span><span>Dashboard</span></button>
        <button class="nav-link" data-page="pedidos"><span class="nav-icon">▤</span><span>Pedidos</span><span class="nav-count" id="pendingCount">0</span></button>
        <button class="nav-link" data-page="platos"><span class="nav-icon">♨</span><span>Platos</span></button>
        <button class="nav-link" data-page="inventario"><span class="nav-icon">▦</span><span>Inventario</span></button>
        <button class="nav-link" data-page="ventas"><span class="nav-icon">↗</span><span>Ventas</span></button>
        <button class="nav-link" data-page="usuarios"><span class="nav-icon">♙</span><span>Usuarios</span></button>
      </nav>

      <div class="sidebar-bottom">
        <div class="sidebar-note">
          <div class="note-icon">✦</div>
          <div>
            <strong>Un buen servicio</strong>
            <p>Comienza con una buena organización.</p>
          </div>
        </div>
        <div class="profile-mini">
          <div class="avatar avatar-gold" id="sidebarAvatar">AD</div>
          <div class="profile-info"><strong id="sidebarUserName">Administrador</strong><span id="sidebarUserRole">Acceso completo</span></div>
          <span class="profile-dots">✦</span>
        </div>
      </div>
    </aside>

    <div class="main-area">
      <header class="topbar">
        <div class="topbar-left">
          <button class="icon-button menu-toggle" id="menuToggle" aria-label="Abrir menú">☰</button>
          <div class="breadcrumb"><span>Restaurante</span><span class="crumb-separator">/</span><strong id="breadcrumbCurrent">Dashboard</strong></div>
        </div>
        <div class="topbar-actions">
          <label class="top-search">
            <span aria-hidden="true">⌕</span>
            <input id="globalSearch" type="search" placeholder="Buscar en el panel..." aria-label="Buscar" />
            <kbd>⌘ K</kbd>
          </label>
          <div class="top-date" id="todayLabel">Jueves, 3 de diciembre</div>
          <button class="icon-button notification-button" id="notificationButton" aria-label="Notificaciones"><span>♧</span><i></i></button>
          <div class="session-user"><span class="session-user-name" id="topUserName">Administrador</span><span class="session-user-role" id="topUserRole">Administrador</span></div>
          <div class="top-avatar" id="topAvatar">AD</div>
          <button class="logout-button" id="logoutButton" type="button" title="Cerrar sesión">Salir <span>↗</span></button>
        </div>
      </header>

      <main class="content" id="pageContent" tabindex="-1">
        <!-- El contenido de cada módulo se genera desde js/app.js -->
      </main>
      <footer class="footer"><span>© <span id="yearLabel"></span> D'RAFFI</span><span>Administración del restaurante <b>·</b> Hecho para servir mejor</span></footer>
    </div>
  </div>

  <div class="sidebar-overlay" id="sidebarOverlay"></div>
  <div class="modal-root" id="modalRoot" aria-live="polite"></div>
  <div class="toast-region" id="toastRegion" aria-live="polite" aria-atomic="true"></div>

  <script src="{{ asset('js/data.js') }}"></script>
  <script src="{{ asset('js/app.js') }}"></script>
</body>
</html>
