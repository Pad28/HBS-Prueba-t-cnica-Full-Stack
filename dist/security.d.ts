import { NextFunction, Request, Response } from "express";
export declare function authInsecure(req: Request, res: Response, next: NextFunction): Response<any, Record<string, any>> | undefined;
export declare function authSigned(req: Request, res: Response, next: NextFunction): void;
