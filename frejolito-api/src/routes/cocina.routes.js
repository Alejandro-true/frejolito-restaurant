import { Router } from 'express';
import * as controller from '../controllers/detallePedido.controller.js';
import { validarParametroId } from '../middlewares/validar-id.middleware.js';
const router = Router();
router.get('/', controller.cocina);
router.patch('/:detalleId/estado', validarParametroId('detalleId'), controller.cambiarEstado);
export default router;
