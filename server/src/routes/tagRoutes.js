import { Router } from 'express';
import { prisma } from '../config/database.js';
import { sendSuccess } from '../utils/response.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const search = (req.query.search || '').trim();
    const tags = await prisma.tag.findMany({
      where: search
        ? { name: { contains: search, mode: 'insensitive' } }
        : undefined,
      orderBy: { name: 'asc' },
      select: { id: true, name: true, slug: true },
    });

    return sendSuccess(res, 200, 'Tags retrieved successfully.', { tags });
  } catch (error) {
    return next(error);
  }
});

export default router;
