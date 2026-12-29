import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';

dotenv.config();

const prisma = new PrismaClient();

const defaultCategories = [
  {
    name: 'Engineering',
    slug: 'engineering',
    description: 'Deep dives into full-stack architecture, performance, clean code, and modern web tooling.',
  },
  {
    name: 'Design Systems',
    slug: 'design-systems',
    description: 'Typography, component libraries, responsive layouts, accessibility, and editorial polish.',
  },
  {
    name: 'AI & Data',
    slug: 'ai-and-data',
    description: 'Practical guides on applied machine learning, data pipelines, and intelligent workflows.',
  },
  {
    name: 'Product Craft',
    slug: 'product-craft',
    description: 'Essays on product strategy, user research, shipping thoughtfully, and team rituals.',
  },
  {
    name: 'Cloud & DevOps',
    slug: 'cloud-devops',
    description: 'Infrastructure automation, containers, deployment reliability, and monitoring at scale.',
  },
  {
    name: 'Career Growth',
    slug: 'career-growth',
    description: 'Mentorship, technical writing, leadership transitions, and sustainable engineering habits.',
  },
];

const defaultTags = [
  'React',
  'JavaScript',
  'Tailwind CSS',
  'Node.js',
  'PostgreSQL',
  'Prisma',
  'UI/UX',
  'Typography',
  'Architecture',
  'Performance',
  'API Design',
  'Testing',
];

async function main() {
  for (const cat of defaultCategories) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    });
  }

  for (const name of defaultTags) {
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    await prisma.tag.upsert({
      where: { slug },
      update: {},
      create: { name, slug },
    });
  }

  console.log('[seed] Categories and tags seeded successfully.');
}

main()
  .catch((error) => {
    console.error('[seed] Error:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
