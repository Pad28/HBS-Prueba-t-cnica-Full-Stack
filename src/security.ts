import { NextFunction, Request, Response } from "express";
import { AuthenticatedRequest } from "./types";
import crypto from "crypto";

// INSEGURO (para comparar)
export function authInsecure(req: Request, res: Response, next: NextFunction) {
    const userId = req.header('x-user-id');
    if (!userId) return res.status(401).json({ error: 'missing user' });
    (req as AuthenticatedRequest).user = { id: userId };
    next();
}


// TODO: implementar authSigned (Desafío A)
// Requisitos:
// - Headers: x-user-id, x-timestamp (ms UNIX), x-signature
// - x-signature = HMAC_SHA256(userId + timestamp, SECRET)
// - |now - timestamp| <= 5 min
// - Comparación en tiempo constante
// - SECRET por env var (SECRET=devsecret). Si falta → 500.
export function authSigned(req: Request, res: Response, next: NextFunction): void {
    // Verificar que existe SECRET en variables de entorno
    const secret = process.env.SECRET;
    if (!secret) {
        res.status(500).json({ error: 'Server configuration error' });
        return;
    }

    // Obtener headers requeridos
    const userId = req.header('x-user-id');
    const timestamp = req.header('x-timestamp');
    const signature = req.header('x-signature');

    // Validar que todos los headers están presentes
    if (!userId || !timestamp || !signature) {
        res.status(401).json({
            error: 'Missing required headers: x-user-id, x-timestamp, x-signature'
        });
        return;
    }

    // Validar formato del timestamp
    const timestampNum = parseInt(timestamp, 10);
    if (isNaN(timestampNum) || timestampNum <= 0) {
        res.status(401).json({ error: 'Invalid timestamp format' });
        return;
    }

    // Verificar ventana de tiempo (5 minutos = 300,000 ms)
    const now = Date.now();
    const timeDiff = Math.abs(now - timestampNum);
    const fiveMinutesInMs = 5 * 60 * 1000;

    if (timeDiff > fiveMinutesInMs) {
        res.status(401).json({ error: 'Request timestamp outside valid window' });
        return;
    }

    // Generar firma esperada
    const message = userId + timestamp;
    const expectedSignature = crypto
        .createHmac('sha256', secret)
        .update(message)
        .digest('hex');

    // Comparación en tiempo constante para prevenir timing attacks
    if (!constantTimeCompare(signature, expectedSignature)) {
        res.status(401).json({ error: 'Invalid signature' });
        return;
    }

    // Si todo es válido, establecer usuario y continuar
    (req as AuthenticatedRequest).user = { id: userId };
    next();
}

// Función para comparación en tiempo constante
function constantTimeCompare(a: string, b: string): boolean {
    if (a.length !== b.length) {
        return false;
    }

    let result = 0;
    for (let i = 0; i < a.length; i++) {
        result |= a.charCodeAt(i) ^ b.charCodeAt(i);
    }

    return result === 0;
}