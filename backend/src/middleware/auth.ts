import { Request, Response, NextFunction } from 'express';

/**
 * API Key middleware.
 * Checks for X-API-Key header matching the API_SECRET_KEY env var.
 * In development mode, allows requests through if no key is configured.
 */
export const apiKeyAuth = (req: Request, res: Response, next: NextFunction): void => {
  const secret = process.env.API_SECRET_KEY;

  // If no secret configured and in development, skip auth
  if (!secret || secret === 'change-me-to-a-random-32-char-secret') {
    if (process.env.NODE_ENV !== 'production') {
      next();
      return;
    }
  }

  const providedKey = req.headers['x-api-key'] as string | undefined;

  if (!providedKey || providedKey !== secret) {
    res.status(401).json({
      success: false,
      message: 'Unauthorized: Invalid or missing API key (X-API-Key header required)',
    });
    return;
  }

  next();
};
