import { Router } from 'express';
import { validarId } from '../middlewares/validar-id.middleware.js';
export function rutasCrud(controller) {
  const router = Router();
  router.get('/', controller.listar);
  router.post('/', controller.crear);
  router.get('/:id', validarId, controller.obtener);
  router.put('/:id', validarId, controller.actualizar);
  router.patch('/:id', validarId, controller.actualizar);
  router.delete('/:id', validarId, controller.eliminar);
  return router;
}
