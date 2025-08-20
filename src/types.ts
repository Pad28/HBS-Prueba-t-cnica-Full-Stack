import { Request } from 'express';

// Tipos para los items de orden
export interface OrderItem {
    sku: string;
    qty: number;
    price: number;
}

// Tipo para las órdenes
export interface Order {
    id: number;
    userId: string;
    items: OrderItem[];
    createdAt: string;
}

// Tipo para el resumen de productos
export interface ProductSummary {
    sku: string;
    qty: number;
    amount: number;
}

// Extensión del Request de Express para incluir user
export interface AuthenticatedRequest extends Request {
    user: {
        id: string;
    };
}
