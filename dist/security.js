import crypto from "crypto";
// INSEGURO (para comparar)
export function authInsecure(req, res, next) {
    const userId = req.header('x-user-id');
    if (!userId)
        return res.status(401).json({ error: 'missing user' });
    req.user = { id: userId };
    next();
}
// TODO: implementar authSigned (Desafío A)
// Requisitos:
// - Headers: x-user-id, x-timestamp (ms UNIX), x-signature
// - x-signature = HMAC_SHA256(userId + timestamp, SECRET)
// - |now - timestamp| <= 5 min
// - Comparación en tiempo constante
// - SECRET por env var (SECRET=devsecret). Si falta → 500.
export function authSigned(req, res, next) {
    // Validamos si existe el SECRET en las variables de entorno, de lo contrario respondemos con un status 500
    const secret = process.env.SECRET;
    if (!secret) {
        res.status(500).json({ error: "Server configuration error" });
        return;
    }
    const userId = req.header("x-user-id");
    const timestamp = req.header("x-timestamp");
    const signature = req.header("x-signature");
    // Validamos que todos lo headers han sido incluidos
    if (!userId || !timestamp || !signature) {
        res.status(401).json({
            error: "Missing required headers: x-user-id, x-timestamp, x-signature"
        });
        return;
    }
    // Comprobamos que el timestamp tiene un formato valido de lo contrario respondemos con un status 401
    const timestampNum = parseInt(timestamp, 10);
    if (isNaN(timestampNum) || timestampNum <= 0) {
        res.status(401).json({
            error: "Invalid timestamp format"
        });
        return;
    }
    // Varificamos la ventana de tiempo (5 minutos)
    const now = Date.now();
    const timeDiff = Math.abs(now - timestampNum);
    const fiveMminutesInMs = 5 * 60 * 1000;
    if (timeDiff > fiveMminutesInMs) {
        res.status(401).json({ error: 'Request timestamp outside valid window' });
    }
    // Generamos la firma esperada
    const message = userId + timestamp;
    const expectedSignature = crypto
        .createHmac("sha256", secret)
        .update(message)
        .digest("hex");
    // Comparacion en tiempo constante
    if (!constatnTimeCompare(signature, expectedSignature)) {
        res.status(401).json({ error: "Invalid signature" });
    }
    // Si todo  es valido, establecemos el usuario y continuamos
    req.user = { id: userId };
    next();
}
const constatnTimeCompare = (a, b) => {
    if (a.length !== b.length)
        return false;
    let result = 0;
    for (let i = 0; i < a.length; i++) {
        result = a.charCodeAt(i) ^ b.charCodeAt(i);
    }
    return result === 0;
};
