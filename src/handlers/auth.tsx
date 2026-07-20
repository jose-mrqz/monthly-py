import { Hono, Context } from 'hono'
import { db } from '../db'
import { o365_router } from './auth/o365'
import { currentPeriodTenantListHref } from '../types'
import type { AppEnv } from '../middleware/session'
import { AppHead } from '../components/AppHead'

export const auth_router = new Hono<{ Variables: AppEnv['Variables'] }>()
  .get('/signin/', signin_get)
  .post('/signin/', signin_post)
  .post('/signout/', signout_post)

auth_router.route('/o365', o365_router)

async function signin_get(c: Context<{ Variables: AppEnv['Variables'] }>) {
  if (c.get('session').get('userId')) {
    return c.redirect(currentPeriodTenantListHref())
  }
  const error = c.req.query('error')
  return c.html(<SigninPage error={error} />)
}

async function signin_post(c: Context<{ Variables: AppEnv['Variables'] }>) {
  const formData = await c.req.formData()
  const username = String(formData.get('username') ?? '').trim()
  const password = String(formData.get('password') ?? '').trim()

  if (!username || !password) {
    return c.html(
      <SigninPage error="Usuario y contraseña son obligatorios" username={username} />
    )
  }

  const user = await authenticate(username, password)
  if (!user) {
    return c.html(
      <SigninPage error="Usuario o contraseña incorrectos" username={username} />
    )
  }

  const session = c.get('session')
  session.set('userId', user.id)
  session.set('username', user.username)

  const today = new Date()
  const year = today.getFullYear()
  const month = today.getMonth() + 1

  return c.redirect(currentPeriodTenantListHref())
}

async function signout_post(c: Context<{ Variables: AppEnv['Variables'] }>) {
  c.get('session').deleteSession()
  c.header('Set-Cookie', 'session=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax', { append: true })
  return c.redirect('/monthly-py/auth/signin/')
}

type UserRow = {
  id: number
  username: string
  password: string
}

export async function hash_password(password: string): Promise<string> {
  return Bun.password.hash(password)
}

async function verify_password(password: string, hash: string): Promise<boolean> {
  return Bun.password.verify(password, hash)
}

export function find_user_by_username(username: string): UserRow | null {
  const query = `select id, username, password from user where username = $username limit 1`
  return db.query(query).get({ $username: username }) as UserRow | null
}

async function authenticate(username: string, password: string): Promise<UserRow | null> {
  const user = find_user_by_username(username)
  if (!user) return null
  const ok = await verify_password(password, user.password)
  return ok ? user : null
}

// TODO: move this to state interaction of jsx.
const SIGNIN_SCRIPT = `
document.addEventListener('DOMContentLoaded', function () {
  var form = document.getElementById('signin-form');
  var submit = document.getElementById('signin-submit');
  var spinner = document.getElementById('signin-spinner');
  var label = document.getElementById('signin-submit-label');

  if (!form || !submit || !spinner || !label) return;

  function setLoading(loading) {
    submit.disabled = loading;
    submit.setAttribute('aria-busy', loading ? 'true' : 'false');
    spinner.classList.toggle('hidden', !loading);
    label.textContent = loading ? 'Ingresando...' : 'Iniciar sesión';
  }

  form.addEventListener('submit', function () {
    setLoading(true);
  });

  window.addEventListener('pageshow', function () {
    setLoading(false);
  });
});
`

type SigninPageProps = {
  error?: string
  username?: string
}

function SigninPage({ error, username }: SigninPageProps) {
  return (
    <html lang="es" data-theme="monthlypy">
      <AppHead title="Monthly Py | Iniciar sesión" headScript={SIGNIN_SCRIPT} />
      <body class="min-h-screen bg-base-200 text-base-content">
        <main class="min-h-screen px-4 py-8 sm:py-12">
          <div class="mx-auto w-full max-w-6xl">
            <div class="grid w-full grid-cols-1 items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
              <section class="order-2 space-y-7 lg:order-1">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="inline-flex items-center gap-2 rounded-full border border-base-300 bg-base-100 px-3 py-1 text-xs font-medium text-base-content/70">
                    <span class="inline-block size-1.5 rounded-full bg-primary" aria-hidden="true"></span>
                    Monthly Py
                  </span>
                  <span class="caption">Reporte de ventas</span>
                </div>

                <div class="space-y-3">
                  <h1 class="text-4xl font-semibold tracking-tight sm:text-5xl">
                    Reporte de ventas de locales
                  </h1>
                  <p class="max-w-xl text-base leading-relaxed text-base-content/70 sm:text-lg">
                    Ingresa para registrar y revisar los reportes de ventas mensuales
                    y diarios de cada local del centro comercial.
                  </p>
                </div>

                <div class="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div class="card-surface p-4">
                    <p class="caption">Reportes</p>
                    <p class="mt-1 text-xl font-semibold tracking-tight">Mensual y diario</p>
                    <p class="text-xs text-base-content/60">por local</p>
                  </div>
                  <div class="card-surface p-4">
                    <p class="caption">Locales</p>
                    <p class="mt-1 text-xl font-semibold tracking-tight">Todos</p>
                    <p class="text-xs text-base-content/60">en un solo panel</p>
                  </div>
                  <div class="card-surface p-4">
                    <p class="caption">Estado</p>
                    <p class="mt-1 text-xl font-semibold tracking-tight text-success">Activo</p>
                    <p class="text-xs text-base-content/60">centro comercial</p>
                  </div>
                </div>
              </section>

              <section class="card-surface order-1 w-full p-6 sm:p-8 lg:order-2">
                <div class="space-y-6">
                  <div class="space-y-1.5">
                    <p class="caption">Acceso</p>
                    <h2 class="text-2xl font-semibold tracking-tight">Bienvenido</h2>
                    <p class="text-sm text-base-content/60">
                      Ingresa tus credenciales para continuar.
                    </p>
                  </div>

                  {error && (
                    <div class="flex items-start gap-3 rounded-box border border-error/30 bg-error/10 px-4 py-3 text-sm text-base-content/80">
                      <span aria-hidden="true" class="mt-0.5 inline-block size-1.5 shrink-0 rounded-full bg-error"></span>
                      <span>{error}</span>
                    </div>
                  )}

                  <form id="signin-form" method="post" class="space-y-4">
                    <label class="form-control w-full">
                      <div class="label py-1">
                        <span class="label-text text-sm font-medium text-base-content">Usuario</span>
                      </div>
                      <input
                        name="username"
                        autocomplete="username"
                        autocapitalize="none"
                        spellcheck={false}
                        class="input input-bordered w-full"
                        placeholder="tu.usuario"
                        value={username ?? ''}
                        required
                      />
                    </label>

                    <label class="form-control w-full">
                      <div class="label py-1">
                        <span class="label-text text-sm font-medium text-base-content">Contraseña</span>
                      </div>
                      <input
                        name="password"
                        type="password"
                        autocomplete="current-password"
                        class="input input-bordered w-full"
                        placeholder="••••••••"
                        required
                      />
                    </label>

                    <button id="signin-submit" type="submit" aria-busy="false" class="btn btn-primary w-full normal-case mt-2">
                      <span id="signin-spinner" class="loading loading-spinner loading-sm hidden" aria-hidden="true"></span>
                      <span id="signin-submit-label">Iniciar sesión</span>
                    </button>
                  </form>

                  <div class="divider-eyebrow" aria-hidden="true">o</div>

                  <a href="/monthly-py/auth/o365/signin/" class="btn btn-outline w-full normal-case gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 23 23" class="h-5 w-5" aria-hidden="true">
                      <path fill="#f3f3f3" d="M0 0h23v23H0z" />
                      <path fill="#f35325" d="M1 1h10v10H1z" />
                      <path fill="#81bc06" d="M12 1h10v10H12z" />
                      <path fill="#05a6f0" d="M1 12h10v10H1z" />
                      <path fill="#ffba08" d="M12 12h10v10H12z" />
                    </svg>
                    Iniciar sesión con Office 365
                  </a>

                  <p class="text-center text-xs text-base-content/55">
                    Contacta a tu administrador si necesitas acceso.
                  </p>
                </div>
              </section>
            </div>
          </div>
        </main>
      </body>
    </html>
  )
}
