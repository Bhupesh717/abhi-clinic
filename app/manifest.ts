import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Dr. Abhishek Family Clinic — Ridhi Sidhi Homeo Clinic',
    short_name: 'Dr. Abhishek Clinic',
    description:
      'Personalized homeopathic and family physician consultations with Dr. Abhishek Kaushik in Mahesh Nagar, Jaipur.',
    start_url: '/',
    display: 'standalone',
    background_color: '#faf8f2',
    theme_color: '#104333',
    icons: [
      {
        src: '/favicon.png',
        sizes: '512x512',
        type: 'image/png',
      },
      {
        src: '/apple-icon.png',
        sizes: '180x180',
        type: 'image/png',
      },
    ],
  }
}
