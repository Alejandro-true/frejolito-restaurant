import { CurrencyPipe, DatePipe, NgClass, UpperCasePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { RestauranteService } from './services/restaurante.service';
import { Categoria, DetallePedido, EstadoCocina, LineaCarrito, Mesa, Pedido, Producto, Usuario, Vista } from './models/restaurante.model';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [FormsModule, CurrencyPipe, DatePipe, NgClass, UpperCasePipe],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent {
  private readonly restaurante = inject(RestauranteService);

  usuario: Usuario | null = null;
  pin = '';
  vista: Vista = 'mesas';
  cargando = false;
  aviso = '';
  error = '';
  mesas: Mesa[] = [];
  categorias: Categoria[] = [];
  productos: Producto[] = [];
  pedidos: Pedido[] = [];
  pedidosCocina: DetallePedido[] = [];
  categoriaActiva: number | null = null;
  mesaSeleccionada: Mesa | null = null;
  carrito: LineaCarrito[] = [];
  busqueda = '';
  filtroMesas: 'TODAS' | 'LIBRE' | 'OCUPADA' = 'TODAS';

  get nombreCorto(): string { return this.usuario?.nombre.split(' ')[0] ?? 'Equipo'; }
  get mesasFiltradas(): Mesa[] { return this.filtroMesas === 'TODAS' ? this.mesas : this.mesas.filter((mesa) => mesa.estado === this.filtroMesas); }
  get mesasLibres(): number { return this.mesas.filter((mesa) => mesa.estado === 'LIBRE').length; }
  get mesasOcupadas(): number { return this.mesas.filter((mesa) => mesa.estado === 'OCUPADA').length; }
  get productosFiltrados(): Producto[] {
    const q = this.busqueda.trim().toLocaleLowerCase('es');
    return this.productos.filter((producto) => (!this.categoriaActiva || producto.categoria_id === this.categoriaActiva) && (!q || `${producto.nombre} ${producto.descripcion ?? ''}`.toLocaleLowerCase('es').includes(q)));
  }
  get pedidosAbiertos(): Pedido[] { return this.pedidos.filter((pedido) => pedido.estado === 'ABIERTO'); }
  get cuentaCarrito(): number { return this.carrito.reduce((suma, linea) => suma + Number(linea.producto.precio) * linea.cantidad, 0); }
  get cantidadCarrito(): number { return this.carrito.reduce((suma, linea) => suma + linea.cantidad, 0); }
  get hora(): Date { return new Date(); }
  get tituloVista(): string {
    return ({ mesas: 'Salón y mesas', menu: 'Carta del día', pedidos: 'Pedidos activos', cocina: 'Comandero' } satisfies Record<Vista, string>)[this.vista];
  }

  iniciarSesion(): void {
    if (this.pin.length < 4 || this.cargando) return;
    this.limpiarMensajes();
    this.cargando = true;
    this.restaurante.iniciarSesion(this.pin).subscribe({
      next: (usuario) => { this.usuario = usuario; this.pin = ''; this.cargando = false; this.cargarDatos(); },
      error: (err: unknown) => { this.cargando = false; this.error = this.mensajeError(err, 'No se pudo iniciar sesión. Revisa tu PIN.'); },
    });
  }
  cerrarSesion(): void { this.usuario = null; this.vista = 'mesas'; this.mesaSeleccionada = null; this.carrito = []; this.limpiarMensajes(); }
  cambiarVista(vista: Vista): void {
    if (vista !== 'menu') {
      this.mesaSeleccionada = null;
      this.carrito = [];
    }
    this.vista = vista;
    this.limpiarMensajes();
  }
  cargarDatos(): void {
    this.cargarMesas(); this.cargarMenu(); this.cargarPedidos(); this.cargarCocina();
  }
  cargarMesas(): void {
    this.restaurante.obtenerMesas().subscribe({ next: (mesas) => this.mesas = mesas, error: (err: unknown) => this.error = this.mensajeError(err, 'No se pudieron cargar las mesas.') });
  }
  cargarMenu(): void {
    this.restaurante.obtenerCategorias().subscribe({ next: (categorias) => this.categorias = categorias, error: (err: unknown) => this.error = this.mensajeError(err, 'No se pudieron cargar las categorías.') });
    this.restaurante.obtenerProductos().subscribe({ next: (productos) => this.productos = productos, error: (err: unknown) => this.error = this.mensajeError(err, 'No se pudo cargar la carta.') });
  }
  cargarPedidos(): void {
    this.restaurante.obtenerPedidos('ABIERTO').subscribe({ next: (pedidos) => this.pedidos = pedidos, error: (err: unknown) => this.error = this.mensajeError(err, 'No se pudieron cargar los pedidos.') });
  }
  cargarCocina(): void {
    this.restaurante.obtenerCocina().subscribe({ next: (pedidos) => this.pedidosCocina = pedidos, error: (err: unknown) => this.error = this.mensajeError(err, 'No se pudo cargar cocina.') });
  }
  refrescar(): void { this.limpiarMensajes(); this.cargarDatos(); this.aviso = 'Información actualizada'; }

  seleccionarMesa(mesa: Mesa): void {
    this.limpiarMensajes();
    if (mesa.estado === 'POR_COBRAR') {
      this.cambiarVista('pedidos');
      return;
    }
    if (this.mesaSeleccionada?.id !== mesa.id) this.carrito = [];
    this.mesaSeleccionada = mesa;
    this.vista = 'menu';
    this.aviso = mesa.estado === 'LIBRE'
      ? `${mesa.numero} abierta. Elige los platos.`
      : `Agregando productos a ${mesa.numero}.`;
  }
  agregarAUnPedido(pedido: Pedido): void {
    this.mesaSeleccionada = pedido.mesa ?? this.mesas.find((mesa) => mesa.id === pedido.mesa_id) ?? null;
    this.cambiarVista('menu');
  }
  agregarAlCarrito(producto: Producto): void {
    const existente = this.carrito.find((linea) => linea.producto.id === producto.id);
    if (existente) existente.cantidad += 1;
    else this.carrito = [...this.carrito, { producto, cantidad: 1, notas: '' }];
  }
  cambiarCantidad(linea: LineaCarrito, delta: number): void {
    linea.cantidad += delta;
    if (linea.cantidad <= 0) this.carrito = this.carrito.filter((item) => item !== linea);
  }
  quitarDelCarrito(linea: LineaCarrito): void { this.carrito = this.carrito.filter((item) => item !== linea); }
  enviarPedido(): void {
    if (!this.usuario || !this.mesaSeleccionada || !this.carrito.length || this.cargando) return;
    this.limpiarMensajes(); this.cargando = true;
    const items = this.carrito.map((linea) => ({ producto_id: linea.producto.id, cantidad: linea.cantidad, notas: linea.notas.trim() }));
    const pedidoAbierto = this.mesaSeleccionada.pedido_abierto ?? this.pedidos.find((pedido) => pedido.mesa_id === this.mesaSeleccionada?.id);
    const peticion = pedidoAbierto
      ? this.restaurante.agregarItems(pedidoAbierto.id, items)
      : this.restaurante.crearPedido(this.mesaSeleccionada.id, this.usuario.id, items);
    peticion.subscribe({
      next: () => { this.cargando = false; this.carrito = []; this.mesaSeleccionada = null; this.vista = 'mesas'; this.aviso = 'Pedido enviado a cocina'; this.cargarDatos(); },
      error: (err: unknown) => { this.cargando = false; this.error = this.mensajeError(err, 'No se pudo enviar el pedido.'); },
    });
  }
  cerrarPedido(pedido: Pedido, estado: 'PAGADO' | 'CANCELADO'): void {
    const mensaje = estado === 'PAGADO' ? '¿Confirmas el cobro de esta cuenta?' : '¿Deseas cancelar este pedido?';
    if (!window.confirm(mensaje)) return;
    this.limpiarMensajes();
    this.restaurante.cambiarEstadoPedido(pedido.id, estado).subscribe({
      next: () => { this.aviso = estado === 'PAGADO' ? 'Cuenta cobrada. La mesa está libre.' : 'Pedido cancelado'; this.cargarDatos(); },
      error: (err: unknown) => this.error = this.mensajeError(err, 'No se pudo cerrar el pedido.'),
    });
  }
  siguienteEstado(detalle: DetallePedido): EstadoCocina | null {
    return ({ PENDIENTE: 'EN_PREPARACION', EN_PREPARACION: 'LISTO', LISTO: 'ENTREGADO', ENTREGADO: null } as Record<EstadoCocina, EstadoCocina | null>)[detalle.estado_cocina];
  }
  avanzarCocina(detalle: DetallePedido): void {
    const estado = this.siguienteEstado(detalle);
    if (!estado) return;
    this.restaurante.cambiarEstadoCocina(detalle.id, estado).subscribe({
      next: () => { this.aviso = `Pedido marcado como ${this.etiquetaEstado(estado).toLocaleLowerCase('es')}`; this.cargarCocina(); },
      error: (err: unknown) => this.error = this.mensajeError(err, 'No se pudo actualizar el estado de cocina.'),
    });
  }
  siguienteAccion(detalle: DetallePedido): string {
    return ({ PENDIENTE: 'Empezar preparación', EN_PREPARACION: 'Marcar como listo', LISTO: 'Marcar entregado', ENTREGADO: 'Entregado' } as Record<EstadoCocina, string>)[detalle.estado_cocina];
  }
  etiquetaEstado(estado: string): string {
    return ({ LIBRE: 'Libre', OCUPADA: 'Ocupada', POR_COBRAR: 'Por cobrar', ABIERTO: 'Abierto', PAGADO: 'Pagado', CANCELADO: 'Cancelado', PENDIENTE: 'Pendiente', EN_PREPARACION: 'Preparando', LISTO: 'Listo', ENTREGADO: 'Entregado' } as Record<string, string>)[estado] ?? estado;
  }
  trackId(_index: number, item: { id: number }): number { return item.id; }
  private limpiarMensajes(): void { this.error = ''; this.aviso = ''; }
  private mensajeError(err: unknown, fallback: string): string {
    if (err instanceof HttpErrorResponse) {
      const body = err.error as { error?: string } | null;
      if (err.status === 0) return 'No hay conexión con la API. Confirma que el servidor esté activo en localhost:3000.';
      return body?.error ?? fallback;
    }
    return fallback;
  }

}
