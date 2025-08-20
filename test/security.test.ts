import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import crypto from 'crypto';
import { Request, Response, NextFunction } from 'express';
import { authSigned } from '../src/security.js';

// Simplified mock interfaces
interface MockRequest {
    header: (key: string) => string | string[] | undefined;
    user?: { id: string };
}

interface MockResponse {
    code?: number;
    body?: any;
    status: (code: number) => MockResponse;
    json: (body: any) => MockResponse;
}

function mockReq(headers: Record<string, string> = {}): MockRequest {
    return { header: (key: string) => headers[key.toLowerCase()] };
}

function mockRes(): MockResponse {
    const response: MockResponse = {
        status(code: number) {
            this.code = code;
            return this;
        },
        json(body: any) {
            this.body = body;
            return this;
        }
    };
    return response;
}

function mockNext(): NextFunction & { called?: boolean } {
    const next = (() => { next.called = true; }) as NextFunction & { called?: boolean };
    next.called = false;
    return next;
}

// Configurar SECRET para tests
process.env.SECRET = 'devsecret';

function generateValidSignature(userId: string, timestamp: string, secret: string = 'devsecret'): string {
    const message = userId + timestamp;
    return crypto.createHmac('sha256', secret).update(message).digest('hex');
}

test('rechaza sin headers', () => {
    const req = mockReq() as unknown as Request;
    const res = mockRes() as unknown as Response;
    const next = mockNext();

    authSigned(req, res, next);

    assert.strictEqual((res as unknown as MockResponse).code, 401);
    assert.strictEqual((res as unknown as MockResponse).body.error, 'Missing required headers: x-user-id, x-timestamp, x-signature');
    assert.strictEqual(next.called, false);
});

test('rechaza con headers incompletos', () => {
    const req = mockReq({ 'x-user-id': 'user123' }) as unknown as Request;
    const res = mockRes() as unknown as Response;
    const next = mockNext();

    authSigned(req, res, next);

    assert.strictEqual((res as unknown as MockResponse).code, 401);
    assert.strictEqual(next.called, false);
});

test('rechaza timestamp inválido', () => {
    const req = mockReq({
        'x-user-id': 'user123',
        'x-timestamp': 'invalid',
        'x-signature': 'somesignature'
    }) as unknown as Request;
    const res = mockRes() as unknown as Response;
    const next = mockNext();

    authSigned(req, res, next);

    assert.strictEqual((res as unknown as MockResponse).code, 401);
    assert.strictEqual((res as unknown as MockResponse).body.error, 'Invalid timestamp format');
    assert.strictEqual(next.called, false);
});

test('rechaza timestamp fuera de ventana', () => {
    const oldTimestamp = Date.now() - (6 * 60 * 1000); // 6 minutos atrás
    const signature = generateValidSignature('user123', oldTimestamp.toString());

    const req = mockReq({
        'x-user-id': 'user123',
        'x-timestamp': oldTimestamp.toString(),
        'x-signature': signature
    }) as unknown as Request;
    const res = mockRes() as unknown as Response;
    const next = mockNext();

    authSigned(req, res, next);

    assert.strictEqual((res as unknown as MockResponse).code, 401);
    assert.strictEqual((res as unknown as MockResponse).body.error, 'Request timestamp outside valid window');
    assert.strictEqual(next.called, false);
});

test('rechaza firma inválida', () => {
    const timestamp = Date.now().toString();

    const req = mockReq({
        'x-user-id': 'user123',
        'x-timestamp': timestamp,
        'x-signature': 'invalidsignature'
    }) as unknown as Request;
    const res = mockRes() as unknown as Response;
    const next = mockNext();

    authSigned(req, res, next);

    assert.strictEqual((res as unknown as MockResponse).code, 401);
    assert.strictEqual((res as unknown as MockResponse).body.error, 'Invalid signature');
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
    }) as unknown as Request;
    const res = mockRes() as unknown as Response;
    const next = mockNext();

    authSigned(req, res, next);

    assert.strictEqual(next.called, true);
    assert.strictEqual((req as any).user.id, userId);
});

test('falla sin SECRET en entorno', () => {
    const originalSecret = process.env.SECRET;
    delete process.env.SECRET;

    const req = mockReq({
        'x-user-id': 'user123',
        'x-timestamp': Date.now().toString(),
        'x-signature': 'somesignature'
    }) as unknown as Request;
    const res = mockRes() as unknown as Response;
    const next = mockNext();

    authSigned(req, res, next);

    assert.strictEqual((res as unknown as MockResponse).code, 500);
    assert.strictEqual((res as unknown as MockResponse).body.error, 'Server configuration error');
    assert.strictEqual(next.called, false);

    // Restaurar SECRET
    process.env.SECRET = originalSecret;
});