import { DetallePedido } from './detallePedido.model.js';
import { Pedido } from './pedido.model.js';
import { Categoria } from './categoria.model.js';
import { Mesa } from './mesa.model.js';
import { Producto } from './producto.model.js';
import { Usuario } from './usuario.model.js';

Categoria.hasMany(Producto, { foreignKey: 'categoria_id', as: 'productos' });
Producto.belongsTo(Categoria, { foreignKey: 'categoria_id', as: 'categoria' });
Usuario.hasMany(Mesa, { foreignKey: 'mesero_asignado_id', as: 'mesasAsignadas', onDelete: 'SET NULL' });
Mesa.belongsTo(Usuario, { foreignKey: 'mesero_asignado_id', as: 'meseroAsignado' });
Usuario.hasMany(Pedido, { foreignKey: 'mesero_id', as: 'pedidos' });
Pedido.belongsTo(Usuario, { foreignKey: 'mesero_id', as: 'mesero' });
Mesa.hasMany(Pedido, { foreignKey: 'mesa_id', as: 'pedidos' });
Pedido.belongsTo(Mesa, { foreignKey: 'mesa_id', as: 'mesa' });
Pedido.hasMany(DetallePedido, { foreignKey: 'pedido_id', as: 'detalles', onDelete: 'CASCADE' });
DetallePedido.belongsTo(Pedido, { foreignKey: 'pedido_id', as: 'pedido' });
Producto.hasMany(DetallePedido, { foreignKey: 'producto_id', as: 'detallesPedido' });
DetallePedido.belongsTo(Producto, { foreignKey: 'producto_id', as: 'producto' });

export { DetallePedido, Pedido, Usuario, Categoria, Mesa, Producto };
