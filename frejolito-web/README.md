# Frejolito Web

Frontend de operaciones para Frejolito Restaurante, construido con Angular standalone.

## Desarrollo

```bash
npm install
npm start
```

La aplicación queda disponible en `http://localhost:4200` y consume la API en `http://localhost:3000/api`. La URL se configura en `src/environments/environments.ts`.

Para iniciar sesión se usa el PIN activo del usuario. La base de datos de ejemplo incluye `1111` (mesero), `2222` (mesero), `3333` (cocina) y `4444` (caja).

## Funciones

- Inicio de sesión por PIN.
- Vista de mesas y estado de las cuentas.
- Carta con filtros, búsqueda y carrito con notas para cocina.
- Envío de pedidos nuevos y adicionales a una mesa.
- Seguimiento y cobro de cuentas abiertas para caja y administración.
- Comandero para avanzar cada plato desde pendiente hasta entregado.
- Diseño adaptable a escritorio y móvil.
