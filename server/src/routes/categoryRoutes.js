import { Router } from 'express';
import { prisma } from '../config/database.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/response.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const search = (req.query.search || '').trim();
    const categories = await prisma.category.findMany({
      where: search
        ? {
            OR: [
              { name: { contains: search, mode: 'insensitive' } },
              { description: { contains: search, mode: 'insensitive' } },
            ],
          }
        : undefined,
      orderBy: { name: 'asc' },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        _count: {
          select: {
            posts: {
              where: { post: { status: 'PUBLISHED' } },
            },
          },
        },
      },
    });

    return sendSuccess(res, 200, 'Categories retrieved successfully.', {
      categories: categories.map((cat) => ({
        id: cat.id,
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        postsCount: cat._count.posts,
      })),
    });
  } catch (error) {
    return next(error);
  }
});

router.get('/:slug', async (req, res, next) => {
  try {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(req.query.limit) || 9, 1), 50);
    const skip = (page - 1) * limit;

    const category = await prisma.category.findUnique({
      where: { slug: req.params.slug.toLowerCase() },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        _count: {
          select: {
            posts: { where: { post: { status: 'PUBLISHED' } } },
          },
        },
      },
    });

    if (!category) {
      throw new ApiError(404, 'Category not found.', 'CATEGORY_NOT_FOUND');
    }

    const [total, posts] = await Promise.all([
      prisma.post.count({
        where: {
          status: 'PUBLISHED',
          categories: { some: { categoryId: category.id } },
        },
      }),
      prisma.post.findMany({
        where: {
          status: 'PUBLISHED',
          categories: { some: { categoryId: category.id } },
        },
        skip,
        take: limit,
        orderBy: { publishedAt: 'desc' },
        include: {
          author: {
            select: { id: true, name: true, username: true, avatar: true, isVerified: true },
          },
          categories: {
            include: { category: { select: { id: true, name: true, slug: true } } },
          },
          tags: {
            include: { tag: { select: { id: true, name: true, slug: true } } },
          },
          _count: { select: { likes: true, comments: true, bookmarks: true } },
        },
      }),
    ]);

    return sendSuccess(res, 200, 'Category retrieved successfully.', {
      category: {
        id: category.id,
        name: category.name,
        slug: category.slug,
        description: category.description,
        postsCount: category._count.posts,
      },
      posts: posts.map((post) => ({
        id: post.id,
        title: post.title,
        slug: post.slug,
        excerpt: post.excerpt || '',
        coverImage: post.coverImage || '',
        status: post.status,
        isFeatured: Boolean(post.isFeatured),
        viewsCount: post.viewsCount ?? 0,
        readingTime: post.readingTime || 1,
        publishedAt: post.publishedAt,
        author: post.author,
        categories: post.categories.map((pc) => pc.category),
        tags: post.tags.map((pt) => pt.tag),
        counts: {
          likes: post._count.likes,
          comments: post._count.comments,
          bookmarks: post._count.bookmarks,
        },
      })),
      meta: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (error) {
    return next(error);
  }
});

export default router;
