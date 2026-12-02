import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Cormorant_Garamond, Plus_Jakarta_Sans } from 'next/font/google'
import Link from 'next/link'
import { Suspense } from 'react'
import { AnalyticsTracker } from '@/components/analytics-tracker'
import { GlobalLoader } from '@/components/global-loader'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import WhatsAppWidget from '@/components/whatsapp-widget'
import './globals.css'

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
})

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
  display: 'swap',
})

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') || 'http://localhost:3000'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Dr. Abhishek Family Clinic | Ridhi Sidhi Homeo Clinic · Jaipur',
    template: '%s | Dr. Abhishek Family Clinic',
  },
  description:
    'Thoughtful, personalized homeopathic and family physician consultations with Dr. Abhishek Kaushik in Mahesh Nagar, Jaipur. Book an in-clinic or online visit.',
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: SITE_URL,
    siteName: 'Dr. Abhishek Family Clinic',
    title: 'Dr. Abhishek Family Clinic | Ridhi Sidhi Homeo Clinic · Jaipur',
    description:
      'Personalized homeopathic and family physician consultations with Dr. Abhishek Kaushik in Mahesh Nagar, Jaipur.',
    images: [{ url: '/logo.png', width: 512, height: 512, alt: 'Dr. Abhishek Family Clinic' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Dr. Abhishek Family Clinic | Ridhi Sidhi Homeo Clinic · Jaipur',
    description:
      'Personalized homeopathic and family physician consultations with Dr. Abhishek Kaushik in Mahesh Nagar, Jaipur.',
    images: ['/logo.png'],
  },
  icons: {
    icon: [
      { url: '/favicon.png', type: 'image/png' },
    ],
    shortcut: '/favicon.png',
    apple: '/apple-icon.png',
  },
}

const clinicJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'MedicalClinic',
  name: 'Dr. Abhishek Family Clinic — Ridhi Sidhi Homeo Clinic',
  url: SITE_URL,
  logo: `${SITE_URL}/logo.png`,
  image: `${SITE_URL}/logo.png`,
  telephone: '+91-9352015670',
  email: 'dr.kaushikhpath@gmail.com',
  medicalSpecialty: 'Homeopathic',
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'C 272, 60 Feet Road, Neelkanth Mahadev Mandir, Mahesh Nagar, Gopal Pura Mode',
    addressLocality: 'Jaipur',
    addressRegion: 'Rajasthan',
    postalCode: '302015',
    addressCountry: 'IN',
  },
  openingHoursSpecification: [
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      opens: '10:00',
      closes: '22:00',
    },
  ],
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#faf8f2',
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${jakarta.variable} ${cormorant.variable}`}>
      <body className="flex min-h-screen flex-col" suppressHydrationWarning>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(clinicJsonLd).replace(/</g, '\\u003c'),
          }}
        />
        <Suspense fallback={null}>
          <GlobalLoader />
          <AnalyticsTracker />
        </Suspense>
        <Link
          className="sr-only fixed left-4 top-4 z-50 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground focus:not-sr-only"
          href="#main-content"
        >
          Skip to content
        </Link>
        <SiteHeader />
        <div className="flex-1">{children}</div>
        <SiteFooter />
        <WhatsAppWidget />
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
