import { Router } from 'express';
import {
  deleteMediaHandler,
  getMediaByIdHandler,
  listMediaHandler,
  uploadMediaHandler,
} from '../controllers/mediaController.js';
import { authenticateUser, verifyAccountStatus } from '../middleware/authMiddleware.js';
import { mediaUploadMiddleware } from '../middleware/uploadMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';
import {
  mediaIdParamValidator,
  mediaListQueryValidator,
} from '../validators/mediaValidators.js';

const router = Router();

router.use(authenticateUser, verifyAccountStatus);

router.get('/', mediaListQueryValidator, validateRequest, listMediaHandler);
router.post('/upload', mediaUploadMiddleware, uploadMediaHandler);
router.get('/:id', mediaIdParamValidator, validateRequest, getMediaByIdHandler);
router.delete('/:id', mediaIdParamValidator, validateRequest, deleteMediaHandler);

export default router;
