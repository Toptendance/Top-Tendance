import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Recherche | Top Tendance Tunisie',
  description: 'Recherchez parmi nos collections prêt-à-porter femme et enfant Top Tendance Tunisie.',
  alternates: {
    canonical: '/search',
  },
};

export default function SearchLayout({ children }: { children: React.ReactNode }) {
  return children;
}
