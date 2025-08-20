import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { ORDERS, productSummaryQuadratic, productSummaryLinear } from '../src/orders.js';
import { Order } from '../src/types.js';

test('summary linear mantiene total de items', () => {
    const out = productSummaryLinear(ORDERS);
    const totalQty = out.reduce((a, x) => a + x.qty, 0);
    const expected = ORDERS.flatMap(o => o.items).reduce((a, x) => a + x.qty, 0);

    assert.strictEqual(totalQty, expected);
});

test('summary linear mantiene total de amount', () => {
    const out = productSummaryLinear(ORDERS);
    const totalAmount = out.reduce((a, x) => a + x.amount, 0);
    const expected = ORDERS.flatMap(o => o.items).reduce((a, x) => a + (x.qty * x.price), 0);

    assert.strictEqual(totalAmount, expected);
});

test('summary linear produce mismo resultado que quadratic', () => {
    const linear = productSummaryLinear(ORDERS);
    const quadratic = productSummaryQuadratic(ORDERS);

    // Ordenar ambos por SKU para comparar
    const sortBySku = (a: any, b: any) => a.sku.localeCompare(b.sku);
    linear.sort(sortBySku);
    quadratic.sort(sortBySku);

    assert.deepStrictEqual(linear, quadratic);
});

test('summary linear está ordenado por amount descendente', () => {
    const out = productSummaryLinear(ORDERS);

    for (let i = 1; i < out.length; i++) {
        assert.ok(out[i - 1].amount >= out[i].amount,
            `Amount at index ${i - 1} (${out[i - 1].amount}) should be >= amount at index ${i} (${out[i].amount})`);
    }
});

test('summary linear maneja dataset vacío', () => {
    const out = productSummaryLinear([]);
    assert.deepStrictEqual(out, []);
});

test('summary linear maneja orden con items vacíos', () => {
    const testOrders: Order[] = [{ id: 1, userId: 'u1', items: [], createdAt: '2025-01-01T10:00:00Z' }];
    const out = productSummaryLinear(testOrders);
    assert.deepStrictEqual(out, []);
});

test('summary linear agrupa correctamente SKUs duplicados', () => {
    const testOrders: Order[] = [
        { id: 1, userId: 'u1', items: [{ sku: 'A', qty: 2, price: 50 }], createdAt: '2025-01-01T10:00:00Z' },
        { id: 2, userId: 'u2', items: [{ sku: 'A', qty: 3, price: 60 }], createdAt: '2025-01-02T10:00:00Z' }
    ];

    const out = productSummaryLinear(testOrders);

    assert.strictEqual(out.length, 1);
    assert.strictEqual(out[0].sku, 'A');
    assert.strictEqual(out[0].qty, 5); // 2 + 3
    assert.strictEqual(out[0].amount, 280); // (2*50) + (3*60) = 100 + 180
});