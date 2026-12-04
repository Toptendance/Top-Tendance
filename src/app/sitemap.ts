import type { MetadataRoute } from 'next';
import productsData from '@/data/products.json';
import type { Product } from '@/types/product';

const BASE_URL = 'https://www.toptendance.net';

const staticRoutes: Array<{
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'];
  priority: number;
}> = [
  { path: '', changeFrequency: 'daily', priority: 1.0 },
  { path: '/women', changeFrequency: 'daily', priority: 0.9 },
  { path: '/kids', changeFrequency: 'daily', priority: 0.9 },
  { path: '/about', changeFrequency: 'monthly', priority: 0.6 },
  { path: '/contact', changeFrequency: 'monthly', priority: 0.6 },
  { path: '/search', changeFrequency: 'weekly', priority: 0.5 },
  { path: '/shipping-returns', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/privacy', changeFrequency: 'yearly', priority: 0.3 },
  { path: '/terms', changeFrequency: 'yearly', priority: 0.3 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const seenSlugs = new Set<string>();
  const productEntries: MetadataRoute.Sitemap = [];

  for (const product of productsData as Product[]) {
    if (!product.slug || seenSlugs.has(product.slug)) continue;
    seenSlugs.add(product.slug);
    productEntries.push({
      url: `${BASE_URL}/product/${product.slug}`,
      changeFrequency: 'weekly',
      priority: 0.8,
    });
  }

  const staticEntries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${BASE_URL}${route.path || '/'}`,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  return [...staticEntries, ...productEntries];
}
