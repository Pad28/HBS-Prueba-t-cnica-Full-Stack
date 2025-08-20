import { Request } from 'express';
export interface OrderItem {
    sku: string;
    qty: number;
    price: number;
}
export interface Order {
    id: number;
    userId: string;
    items: OrderItem[];
    createdAt: string;
}
export interface ProductSummary {
    sku: string;
    qty: number;
    amount: number;
}
export interface AuthenticatedRequest extends Request {
    user: {
        id: string;
    };
}
