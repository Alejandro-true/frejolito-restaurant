export type Rol = 'MESERO' | 'COCINA' | 'CAJA' | 'ADMIN';
export type EstadoMesa = 'LIBRE' | 'OCUPADA' | 'POR_COBRAR';
export type EstadoPedido = 'ABIERTO' | 'PAGADO' | 'CANCELADO';
export type EstadoCocina = 'PENDIENTE' | 'EN_PREPARACION' | 'LISTO' | 'ENTREGADO';
export type Vista = 'mesas' | 'menu' | 'pedidos' | 'cocina';

export interface Usuario { id: number; nombre: string; rol: Rol; activo: boolean }
export interface Categoria { id: number; nombre: string; area_preparacion: 'COCINA' | 'BARRA' }
export interface Producto { id: number; nombre: string; descripcion: string | null; precio: number | string; disponible: boolean; categoria_id: number; categoria?: Categoria }
export interface Mesa { id: number; numero: string; capacidad: number; estado: EstadoMesa; mesero_asignado_id: number | null; meseroAsignado?: Usuario | null; pedidos?: Pedido[]; pedido_abierto?: Pedido | null }
export interface DetallePedido { id: number; cantidad: number; precio_unitario: number | string; notas: string; estado_cocina: EstadoCocina; pedido_id: number; producto_id: number; creado_en: string; producto?: Producto; pedido?: Pedido }
export interface Pedido { id: number; estado: EstadoPedido; total: number | string; mesa_id: number; mesero_id: number; creado_en: string; cerrado_en: string | null; mesa?: Mesa; mesero?: Usuario; detalles?: DetallePedido[] }
export interface LineaCarrito { producto: Producto; cantidad: number; notas: string }
export interface ErrorApi { error?: string; message?: string }
