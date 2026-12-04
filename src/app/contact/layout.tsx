import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Contact | Top Tendance Tunisie',
  description: 'Contactez la boutique Top Tendance en Tunisie par téléphone, WhatsApp ou formulaire en ligne.',
  alternates: {
    canonical: '/contact',
  },
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
