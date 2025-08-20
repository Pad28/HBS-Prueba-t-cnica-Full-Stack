import { Request, Response, Router } from 'express';
import { authInsecure, authSigned } from './security.js';
import { ORDERS, productSummaryQuadratic, productSummaryLinear } from
    './orders.js';
import { AuthenticatedRequest } from './types.js';

const r = Router();
// Desafío A (seguridad)
r.get('/me/insecure', authInsecure, (req: Request, res: Response) => {
    const authReq = req as AuthenticatedRequest;
    res.json({ id: authReq.user.id });
});
r.get('/me/secure', authSigned, (req: Request, res: Response) => {
    const authReq = req as AuthenticatedRequest;
    res.json({ id: authReq.user.id });
});
// Desafío B (paginación)
r.get('/orders', (req: Request, res: Response) => {
    const page = Math.max(1, parseInt(req.query.page as string ?? '1', 10));
    const pageSize = Math.min(100, Math.max(1,
        parseInt(req.query.pageSize as string ?? '5', 10)));
    // TODO: devolver paginado + header X-Total-Count, validar bordes
    return res.status(501).json({ error: 'not implemented' });
});
// Desafío C (performance)
r.get('/products/summary/slow', (_req, res) =>
    res.json(productSummaryQuadratic()));
r.get('/products/summary/fast', (_req, res) =>
    res.json(productSummaryLinear()));
export default r;

