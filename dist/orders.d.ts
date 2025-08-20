import { ProductSummary } from "./types";
export declare const ORDERS: {
    id: number;
    userId: string;
    items: {
        sku: string;
        qty: number;
        price: number;
    }[];
    createdAt: string;
}[];
export declare function productSummaryQuadratic(orders?: {
    id: number;
    userId: string;
    items: {
        sku: string;
        qty: number;
        price: number;
    }[];
    createdAt: string;
}[]): {
    sku: string;
    qty: number;
    amount: number;
}[];
export declare function productSummaryLinear(orders?: {
    id: number;
    userId: string;
    items: {
        sku: string;
        qty: number;
        price: number;
    }[];
    createdAt: string;
}[]): ProductSummary[];
