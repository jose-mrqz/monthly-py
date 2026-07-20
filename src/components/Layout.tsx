import type { FC, Child } from 'hono/jsx'
import { tenantListHref } from '../types'
import { AppHead } from './AppHead'

type LayoutProps = {
  title?: string
  lang?: string
  theme?: string
  backHref?: string
  backLabel?: string
  currentUsername?: string
  periodNav?: { prevHref: string; nextHref: string }
  children?: Child
}

export const Layout: FC<LayoutProps> = ({
  title = 'Monthly Py',
  lang = 'es',
  theme = 'monthlypy',
  backHref,
  backLabel = 'Volver',
  currentUsername,
  periodNav,
  children,
}) => {
  const today = new Date()
  const homePeriod = {
    year: today.getFullYear(),
    month: today.getMonth() + 1,
  }
  const homeHref = tenantListHref(homePeriod)

  return (
    <html lang={lang} data-theme={theme}>
      <AppHead title={title} />
      <body class="min-h-screen bg-base-200 text-base-content">
        <header class="sticky top-0 z-30 border-b border-base-300/70 bg-base-100/85 backdrop-blur">
          <div class="navbar mx-auto max-w-7xl min-h-14 px-4 sm:px-6">
            <div class="flex-1">
              <a href={homeHref} class="flex items-center gap-2 px-2 text-base font-semibold tracking-tight text-base-content">
                <span class="inline-block size-2.5 rounded-full bg-primary" aria-hidden="true"></span>
                Monthly Py
              </a>
            </div>
            <div class="flex-none flex items-center gap-3">
              {currentUsername && (
                <span class="hidden text-sm text-base-content/60 sm:inline-flex">{currentUsername}</span>
              )}
              {currentUsername && (
                <form method="post" action="/monthly-py/auth/signout/" class="flex">
                  <button class="btn btn-ghost btn-sm normal-case" type="submit">Salir</button>
                </form>
              )}
            </div>
          </div>
        </header>

        <div class="mx-auto max-w-7xl px-4 pt-6 sm:px-6 md:pt-8">
          {(backHref || periodNav) && (
            <div class="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div class="flex items-center gap-2">
                {backHref && (
                  <a href={backHref} class="btn btn-ghost btn-sm normal-case">
                    <span aria-hidden="true">←</span> {backLabel}
                  </a>
                )}
              </div>
              {periodNav && (
                <div class="flex items-center gap-2">
                  <a href={periodNav.prevHref} class="btn btn-ghost btn-sm normal-case">
                    <span aria-hidden="true">←</span> Mes anterior
                  </a>
                  <a href={periodNav.nextHref} class="btn btn-ghost btn-sm normal-case">
                    Mes siguiente <span aria-hidden="true">→</span>
                  </a>
                </div>
              )}
            </div>
          )}
          <main>{children}</main>
        </div>
      </body>
    </html>
  )
}
