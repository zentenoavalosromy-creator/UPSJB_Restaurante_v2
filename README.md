# DRAFFI

- sistema/    -> proyecto Laravel (interfaz D\x27RAFFI: login + dashboard)
- prototipo/  -> versión original en HTML estático

## Abrir en Laragon
1. Copia la carpeta DRAFFI a C:\laragon\www\
2. Terminal de Laragon:
   cd C:\laragon\www\DRAFFI\sistema
   composer install
   php artisan serve
3. Abre http://localhost:8000
   (o, con Apache de Laragon: http://localhost/DRAFFI/sistema/public)

Usuarios: administrador / raffi12345  |  mesera / mesera12345
Requiere PHP 8.3 o superior. Los datos se guardan en el localStorage del navegador (no usa MySQL).
