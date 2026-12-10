/**
 * Middleware pour la gestion du APP_ID et CLIENT_ID dans les requêtes API
 */

import { Request, Response, NextFunction } from "express";

export const apiMiddleware = (req: Request, res: Response, next: NextFunction) => {
    const appId = req.headers['x-app-id'];
    const clientId = req.headers['x-client-id'];

    if (!appId || !clientId) {
        return res.status(400).json({ error: "Missing APP_ID or CLIENT_ID in headers" });
    }

    // Vérifier que les identifiants correspondent aux valeurs attendues
    const expectedAppId = process.env.APP_ID;
    const expectedClientId = process.env.CLIENT_ID;

    if (appId !== expectedAppId || clientId !== expectedClientId) {
        return res.status(401).json({ error: "Invalid APP_ID or CLIENT_ID" });
    }

    next();
};


