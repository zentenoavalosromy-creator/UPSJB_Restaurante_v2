/* Carta inicial de D'RAFFI. Los pedidos y las ventas comienzan en cero. */
window.DRAFFI_INITIAL_DATA = {
  orders: [],
  dishes: [
    { id: 1, name: 'Papa a la huancaína', category: 'Entradas', price: 7.00, orders: 0, available: true, image: 'https://www.hola.com/horizon/landscape/9384064293ee-papashuancaina-t.jpg?im=Resize%3D%281200%29' },
    { id: 2, name: 'Causa limeña', category: 'Entradas', price: 8.00, orders: 0, available: true, image: 'https://visit.cstx.gov/imager/files_idss_com/C485/images/listings/a371610a0-2ca067f15056a36_e45adf5f6bc0c5c2a30a39868f44eab6.jpeg' },
    { id: 3, name: 'Sopa criolla', category: 'Entradas', price: 8.00, orders: 0, available: true, image: 'https://static.wixstatic.com/media/9755d8_f9435746cbbf4e38b53a3f9c7992a332~mv2.jpg/v1/fill/w_1000%2Ch_750%2Cal_c%2Cq_85%2Cusm_0.66_1.00_0.01/9755d8_f9435746cbbf4e38b53a3f9c7992a332~mv2.jpg' },
    { id: 4, name: 'Tequeños', category: 'Entradas', price: 6.00, orders: 0, available: true, image: 'https://www.sumaqmikhuna.com/_astro/snacks.uByEHcuW.webp' },

    { id: 5, name: 'Arroz con pollo', category: 'Segundos', price: 13.00, orders: 0, available: true, image: 'https://fullhousemachupicchu.com/wp-content/uploads/2024/12/Arroz-con-Pollo.webp' },
    { id: 6, name: 'Lomo saltado', category: 'Segundos', price: 15.00, orders: 0, available: true, image: 'https://www.peruforless.com/images/blog/lomo-saltado-1-1024x821.jpg' },
    { id: 7, name: 'Ají de gallina', category: 'Segundos', price: 14.00, orders: 0, available: true, image: 'https://peruvianfood.top/wp-content/uploads/2025/08/Aji-de-Gallina-1024x683.png' },
    { id: 8, name: 'Tallarines verdes', category: 'Segundos', price: 12.00, orders: 0, available: true, image: 'https://i.pinimg.com/originals/8c/67/9d/8c679d95edda28ee2863d4adcd93c759.jpg' },
    { id: 9, name: 'Milanesa de pollo', category: 'Segundos', price: 14.00, orders: 0, available: true, image: 'https://img0.didiglobal.com/static/soda_public/do1_LkBzGFNwqKNp2UxzJjMK' },

    { id: 10, name: 'Inca Kola · 500 ml', category: 'Bebidas', price: 3.50, orders: 0, available: true, image: 'https://ultimatetrekking.com/sites/default/files/inca-kola-drink.webp' },
    { id: 11, name: 'Inca Kola · 1 litro', category: 'Bebidas', price: 5.50, orders: 0, available: true, image: 'https://ultimatetrekking.com/sites/default/files/inca-kola-drink.webp' },
    { id: 12, name: 'Inca Kola · 1.5 litros', category: 'Bebidas', price: 7.50, orders: 0, available: true, image: 'https://ultimatetrekking.com/sites/default/files/inca-kola-drink.webp' },
    { id: 13, name: 'Chicha morada', category: 'Bebidas', price: 6.00, orders: 0, available: true, image: 'https://www.tastingtable.com/img/gallery/8-drinks-to-try-in-peru-temp-hed/l-intro-1722241619.jpg' },
    { id: 14, name: 'Maracuyá', category: 'Bebidas', price: 7.00, orders: 0, available: true, image: 'https://dynamic-media-cdn.tripadvisor.com/media/photo-o/2c/7b/4b/81/nuestras-bebidas-maracuya.jpg?h=1200&s=1&w=1200' },
    { id: 15, name: 'Limonada', category: 'Bebidas', price: 6.00, orders: 0, available: true, image: 'https://www.tastingtable.com/img/gallery/8-drinks-to-try-in-peru-temp-hed/l-intro-1722241619.jpg' }
  ],
  inventory: [
    { id: 1, name: 'Arroz extra', category: 'Abarrotes', stock: 18, min: 10, unit: 'kg' },
    { id: 2, name: 'Pechuga de pollo', category: 'Carnes', stock: 6, min: 12, unit: 'kg' },
    { id: 3, name: 'Limón', category: 'Verduras', stock: 8, min: 15, unit: 'kg' },
    { id: 4, name: 'Aceite vegetal', category: 'Abarrotes', stock: 14, min: 8, unit: 'L' },
    { id: 5, name: 'Pescado fresco', category: 'Pescados', stock: 4, min: 10, unit: 'kg' },
    { id: 6, name: 'Cebolla roja', category: 'Verduras', stock: 16, min: 10, unit: 'kg' },
    { id: 7, name: 'Gaseosa personal', category: 'Bebidas', stock: 24, min: 12, unit: 'und.' }
  ],
  users: [
    { id: 1, name: 'Administrador D’Raffi', email: 'administrador', role: 'Administrador', active: true },
    { id: 2, name: 'Mesera D’Raffi', email: 'mesera', role: 'Mesera', active: true }
  ],
  sales: []
};
