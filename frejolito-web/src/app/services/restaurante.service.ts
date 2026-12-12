import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Categoria, DetallePedido, EstadoCocina, EstadoPedido, Mesa, Pedido, Producto, Usuario } from '../models/restaurante.model';
import { environment } from '../../environments/environments';

@Injectable({ providedIn: 'root' })
export class RestauranteService {
  private readonly http = inject(HttpClient);
  private readonly api = environment.apiUrl;

  iniciarSesion(pin_acceso: string): Observable<Usuario> {
    return this.http.post<Usuario>(`${this.api}/auth/pin`, { pin_acceso });
  }
  obtenerMesas(): Observable<Mesa[]> { return this.http.get<Mesa[]>(`${this.api}/mesas-tablero`); }
  obtenerCategorias(): Observable<Categoria[]> { return this.http.get<Categoria[]>(`${this.api}/categorias`); }
  obtenerProductos(categoria_id?: number): Observable<Producto[]> {
    let params = new HttpParams().set('disponible', 'true');
    if (categoria_id) params = params.set('categoria_id', categoria_id);
    return this.http.get<Producto[]>(`${this.api}/productos`, { params });
  }
  obtenerPedidos(estado?: EstadoPedido): Observable<Pedido[]> {
    let params = new HttpParams();
    if (estado) params = params.set('estado', estado);
    return this.http.get<Pedido[]>(`${this.api}/pedidos`, { params });
  }
  obtenerCocina(): Observable<DetallePedido[]> { return this.http.get<DetallePedido[]>(`${this.api}/cocina`); }
  crearPedido(mesa_id: number, mesero_id: number, items: { producto_id: number; cantidad: number; notas: string }[]): Observable<Pedido> {
    return this.http.post<Pedido>(`${this.api}/pedidos`, { mesa_id, mesero_id, items });
  }
  agregarItems(pedido_id: number, items: { producto_id: number; cantidad: number; notas: string }[]): Observable<Pedido> {
    return this.http.post<Pedido>(`${this.api}/pedidos/${pedido_id}/items`, { items });
  }
  cambiarEstadoPedido(pedido_id: number, estado: Extract<EstadoPedido, 'PAGADO' | 'CANCELADO'>): Observable<Pedido> {
    return this.http.patch<Pedido>(`${this.api}/pedidos/${pedido_id}/estado`, { estado });
  }
  cambiarEstadoCocina(detalle_id: number, estado_cocina: EstadoCocina): Observable<DetallePedido> {
    return this.http.patch<DetallePedido>(`${this.api}/cocina/${detalle_id}/estado`, { estado_cocina: estado_cocina });
  }
}
