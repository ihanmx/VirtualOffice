import { Outlet, ScrollRestoration, type RouteObject } from 'react-router'
import { paths } from '@/app/router/paths'
import { SiteFooter, SiteHeader } from '@/shared/components/organisms'
import { AboutPage } from './pages/AboutPage'
import { CareersPage } from './pages/CareersPage'
import { ContactPage } from './pages/ContactPage'
import { FeaturesPage } from './pages/FeaturesPage'
import { HelpPage } from './pages/HelpPage'
import { HomePage } from './pages/HomePage'
import { PricingPage } from './pages/PricingPage'
import { SecurityPage } from './pages/SecurityPage'
import { TermsPage } from './pages/TermsPage'

export const websiteRoutes: RouteObject[] = [
  {
    element: (
      <>
        <SiteHeader />
        <main>
          <Outlet />
        </main>
        <SiteFooter />
        {/* A new page starts at the top (the footer links are at the bottom). */}
        <ScrollRestoration />
      </>
    ),
    children: [
      { path: paths.home, element: <HomePage /> },
      { path: paths.web.features, element: <FeaturesPage /> },
      { path: paths.web.about, element: <AboutPage /> },
      { path: paths.web.pricing, element: <PricingPage /> },
      { path: paths.web.security, element: <SecurityPage /> },
      { path: paths.web.help, element: <HelpPage /> },
      { path: paths.web.contact, element: <ContactPage /> },
      { path: paths.web.careers, element: <CareersPage /> },
      { path: paths.web.terms, element: <TermsPage /> },
    ],
  },
]
