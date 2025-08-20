import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import crypto from 'crypto';
import { authSigned } from '../src/security.js';
function mockReq(headers = {}) {
    return { header: (key) => headers[key.toLowerCase()] };
}
function mockRes() {
    const response = {
        status(code) {
            this.code = code;
            return this;
        },
        json(body) {
            this.body = body;
            return this;
        }
    };
    return response;
}
function mockNext() {
    const next = (() => { next.called = true; });
    next.called = false;
    return next;
}
// Configurar SECRET para tests
process.env.SECRET = 'devsecret';
function generateValidSignature(userId, timestamp, secret = 'devsecret') {
    const message = userId + timestamp;
    return crypto.createHmac('sha256', secret).update(message).digest('hex');
}
test('rechaza sin headers', () => {
    const req = mockReq();
    const res = mockRes();
    const next = mockNext();
    authSigned(req, res, next);
    assert.strictEqual(res.code, 401);
    assert.strictEqual(res.body.error, 'Missing required headers: x-user-id, x-timestamp, x-signature');
    assert.strictEqual(next.called, false);
});
test('rechaza con headers incompletos', () => {
    const req = mockReq({ 'x-user-id': 'user123' });
    const res = mockRes();
    const next = mockNext();
    authSigned(req, res, next);
    assert.strictEqual(res.code, 401);
    assert.strictEqual(next.called, false);
});
test('rechaza timestamp inválido', () => {
    const req = mockReq({
        'x-user-id': 'user123',
        'x-timestamp': 'invalid',
        'x-signature': 'somesignature'
    });
    const res = mockRes();
    const next = mockNext();
    authSigned(req, res, next);
    assert.strictEqual(res.code, 401);
    assert.strictEqual(res.body.error, 'Invalid timestamp format');
    assert.strictEqual(next.called, false);
});
test('rechaza timestamp fuera de ventana', () => {
    const oldTimestamp = Date.now() - (6 * 60 * 1000); // 6 minutos atrás
    const signature = generateValidSignature('user123', oldTimestamp.toString());
    const req = mockReq({
        'x-user-id': 'user123',
        'x-timestamp': oldTimestamp.toString(),
        'x-signature': signature
    });
    const res = mockRes();
    const next = mockNext();
    authSigned(req, res, next);
    assert.strictEqual(res.code, 401);
    assert.strictEqual(res.body.error, 'Request timestamp outside valid window');
    assert.strictEqual(next.called, false);
});
test('rechaza firma inválida', () => {
    const timestamp = Date.now().toString();
    const req = mockReq({
        'x-user-id': 'user123',
        'x-timestamp': timestamp,
        'x-signature': 'invalidsignature'
    });
    const res = mockRes();
    const next = mockNext();
    authSigned(req, res, next);
    assert.strictEqual(res.code, 401);
    assert.strictEqual(res.body.error, 'Invalid signature');
    assert.strictEqual(next.called, false);
});
test('acepta solicitud válida', () => {
    const userId = 'user123';
    const timestamp = Date.now().toString();
    const signature = generateValidSignature(userId, timestamp);
    const req = mockReq({
        'x-user-id': userId,
        'x-timestamp': timestamp,
        'x-signature': signature
    });
    const res = mockRes();
    const next = mockNext();
    authSigned(req, res, next);
    assert.strictEqual(next.called, true);
    assert.strictEqual(req.user.id, userId);
});
test('falla sin SECRET en entorno', () => {
    const originalSecret = process.env.SECRET;
    delete process.env.SECRET;
    const req = mockReq({
        'x-user-id': 'user123',
        'x-timestamp': Date.now().toString(),
        'x-signature': 'somesignature'
    });
    const res = mockRes();
    const next = mockNext();
    authSigned(req, res, next);
    assert.strictEqual(res.code, 500);
    assert.strictEqual(res.body.error, 'Server configuration error');
    assert.strictEqual(next.called, false);
    // Restaurar SECRET
    process.env.SECRET = originalSecret;
});
