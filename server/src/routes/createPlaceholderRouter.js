import { Router } from 'express';

/**
 * Creates a clean placeholder router for endpoints scheduled in later phases.
 * Returns 501 Not Implemented instead of fake data.
 */
export function createPlaceholderRouter(moduleName, plannedPhase) {
  const router = Router();

  router.all('*', (req, res) => {
    res.status(501).json({
      success: false,
      message: `${moduleName} API module is planned for ${plannedPhase}.`,
      error: {
        code: 'NOT_IMPLEMENTED',
        path: req.originalUrl,
      },
    });
  });

  return router;
}
