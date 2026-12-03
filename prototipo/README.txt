D'RAFFI - DASHBOARD ADMINISTRATIVO
==================================

REQUISITOS
- Navegador actualizado (Chrome, Edge o Firefox).
- Visual Studio Code (recomendado).
- Extensión Live Server (recomendada para abrir el proyecto).
- Conexión a internet para cargar las fotografías reales. Si una imagen no carga, se muestra una ilustración local de respaldo.

COMO ABRIR
1. Descomprime DRAFFI-Dashboard.zip.
2. Abre Visual Studio Code.
3. Selecciona Archivo > Abrir carpeta.
4. Elige la carpeta DRAFFI-Dashboard.
5. Abre index.html con Live Server.
6. Inicia sesión con una de las cuentas de prueba indicadas abajo.

CUENTAS DE ACCESO DE DEMOSTRACION

Administradora
Usuario: administrador
Contraseña: raffi12345
Permisos: Dashboard, Pedidos, Platos, Inventario, Ventas y Usuarios. Puede crear, editar, desactivar, eliminar y exportar registros.

Mesera
Usuario: mesera
Contraseña: mesera12345
Permisos: Pedidos y Platos. Puede consultar la carta y registrar pedidos con varios productos. No puede acceder a Dashboard, Inventario, Ventas ni Usuarios, ni modificar la carta, cambiar estados o eliminar pedidos.

FUNCIONALIDADES
- Dashboard de ventas, pedidos y alertas.
- Registro de pedidos con varios productos, cantidades y suma automática.
- Carta separada en Entradas, Segundos y Bebidas.
- Fotografías referenciales de productos con respaldo local.
- Administración de platos, inventario, ventas y usuarios (administradora).
- Exportación CSV (administradora).
- Cifras de ventas y pedidos inicializadas en cero para una instalación nueva.
- Los datos operativos se guardan en localStorage del navegador.
- La sesión se conserva en sessionStorage hasta cerrar sesión o cerrar la pestaña.

IMPORTANTE SOBRE SEGURIDAD
Este proyecto es una demostración de frontend para uso académico/local. Las cuentas y contraseñas están incluidas en JavaScript y los permisos se controlan en el navegador; por ello no constituyen autenticación segura para un negocio en producción. Para proteger información real, conecta el proyecto a un backend (por ejemplo PHP) y valida usuarios, contraseñas y permisos en el servidor, guardando contraseñas con hash.

FOTOGRAFIAS
Consulta CREDITOS-FOTOS.txt para ver las fuentes de las fotografías referenciales utilizadas.

ESTRUCTURA
- index.html: pantalla de acceso y estructura de la aplicación.
- css/styles.css: estilos y diseño adaptable.
- js/data.js: carta, precios y datos iniciales.
- js/app.js: login, permisos, navegación y lógica del sistema.
- assets/: icono e ilustraciones locales de respaldo.

Proyecto D'RAFFI - 2026
