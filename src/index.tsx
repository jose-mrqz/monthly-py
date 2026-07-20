import { Hono } from 'hono'
import { jsx } from 'hono/jsx'
import { Layout } from './components/Layout'
import { TenantService } from './services/tenant.service'
import { TenantRow } from './components/TenantRow';
import { MonthlySaleForm } from './components/MonthlySaleForm';
import { MonthlyAmountOnlyForm } from './components/MonthlyAmountOnlyForm';
import { MonthlyWithModulesForm } from './components/MonthlyWithModulesForm';
import { MonthlyDailyForm, MonthlyDailyFormValues } from './components/MonthlyDailyForm';
import { createPeriod, Period, ReportKind, Tenant, shiftPeriod, tenantListHref, currentPeriodTenantListHref, salesReportHref, monthNameEs } from './types'
import {
  parseMonthlySaleForm,
  parseMonthlyAmountOnlyForm,
  parseMonthlyWithModulesForm,
  parseMonthlyDailyForm,
  FieldErrors,
  ParseResult,
} from './forms/sales-report'
import { SaleService } from './services/monthly-sale.service'
import { SaleInput } from './types'

import { auth_router } from './handlers/auth'
import { session, type AppEnv } from './middleware/session'
import { authRequired } from './middleware/auth-required'

const app = new Hono<{ Variables: AppEnv['Variables'] }>()

app.use('*', session)


app.use('*', authRequired)


app.route('/monthly-py/auth', auth_router)


app.get('/', (c) => {
  if (c.get('session').get('userId')) {
    return c.redirect(currentPeriodTenantListHref());
  }
  return c.redirect('/monthly-py/auth/signin/');
});


app.get('/healthcheck/', (c) => {
  return c.json({ status: 'ok', message: 'cheers 🍻' })
})


app.get('/monthly-py/year/:year/month/:month/tenant/list/', async (c) => {
  const { year, month } = c.req.param()
  const period = createPeriod(Number(month), Number(year))
  const tenants = TenantService.listTenants()
  const periodNav = {
    prevHref: tenantListHref(shiftPeriod(period, -1)),
    nextHref: tenantListHref(shiftPeriod(period, 1)),
  }
  return c.html(
    <Layout currentUsername={c.get('session').get('username') ?? undefined} periodNav={periodNav}>
      <div class="space-y-6">
        <div class="space-y-1.5">
          <p class="caption">Periodo actual</p>
          <h1 class="text-2xl font-semibold tracking-tight sm:text-3xl">Locales</h1>
          <p class="text-sm text-base-content/60">
            {monthNameEs(period.month)} {period.year} — Selecciona un local para registrar o editar su reporte de ventas.
          </p>
        </div>
        <div class="card-surface overflow-hidden">
          <div class="overflow-x-auto">
            <table class="table">
              <thead>
                <tr class="bg-base-200/50">
                  <th class="caption text-left">Razón Social</th>
                  <th class="caption text-left">RUC</th>
                  <th class="caption text-left">Nombre Comercial</th>
                  <th class="caption text-left">Ubicación</th>
                  <th class="caption text-center">Reporte</th>
                  <th class="caption text-right">Acciones</th>
                </tr>
              </thead>
              <tbody class="hairline-divide">
                {tenants.map((tenant) => (
                  <TenantRow tenant={tenant} url={salesReportHref(period, tenant.id)} hasReport={SaleService.hasReport(tenant, period)}></TenantRow>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  )
})


const daysInPeriod = (period: Period): number => {
  return new Date(period.year, period.month, 0).getDate()
}


const emptyDailyValues = (period: Period): MonthlyDailyFormValues => {
  const total = daysInPeriod(period)
  const values: MonthlyDailyFormValues = {}
  for (let n = 1; n <= total; n++) {
    values[n] = { amount: '', transactions: '' }
  }
  return values
}


const dailyValuesFromFormData = (formData: FormData, period: Period): MonthlyDailyFormValues => {
  const total = daysInPeriod(period)
  const values: MonthlyDailyFormValues = {}
  for (let n = 1; n <= total; n++) {
    values[n] = {
      amount: formData.get(`days[${n}].amount`)?.toString() ?? '',
      transactions: formData.get(`days[${n}].transactions`)?.toString() ?? '',
    }
  }
  return values
}


const renderFormForKind = (
  kind: ReportKind,
  url: string,
  period: Period,
  values: Record<string, string> | MonthlyDailyFormValues,
  errors: FieldErrors,
): any => {
  switch (kind) {
    case ReportKind.Monthly:
      return (
        <MonthlySaleForm
          url={url}
          values={{
            amount: (values as any).amount ?? '',
            transactions: (values as any).transactions ?? '',
          }}
          errors={errors as any}
        />
      )
    case ReportKind.MonthlyAmountOnly:
      return (
        <MonthlyAmountOnlyForm
          url={url}
          values={{ amount: (values as any).amount ?? '' }}
          errors={errors as any}
        />
      )
    case ReportKind.MonthlyWithModules:
      return (
        <MonthlyWithModulesForm
          url={url}
          values={{
            amount: (values as any).amount ?? '',
            transactions: (values as any).transactions ?? '',
            modulesAmount: (values as any).modulesAmount ?? '',
            modulesTransactions: (values as any).modulesTransactions ?? '',
          }}
          errors={errors as any}
        />
      )
    case ReportKind.MonthlyDaily:
      return (
        <MonthlyDailyForm
          url={url}
          daysInPeriod={daysInPeriod(period)}
          values={values as MonthlyDailyFormValues}
          errors={errors as any}
        />
      )
  }
}


const emptyValuesFor = (kind: ReportKind, period: Period): Record<string, string> | MonthlyDailyFormValues => {
  if (kind === ReportKind.MonthlyDaily) {
    return emptyDailyValues(period)
  }
  if (kind === ReportKind.MonthlyWithModules) {
    return { amount: '', transactions: '', modulesAmount: '', modulesTransactions: '' }
  }
  if (kind === ReportKind.MonthlyAmountOnly) {
    return { amount: '' }
  }
  return { amount: '', transactions: '' }
}


const valuesFromExisting = (
  existing: SaleInput,
  period: Period,
): Record<string, string> | MonthlyDailyFormValues => {
  switch (existing.kind) {
    case ReportKind.Monthly:
      return { amount: String(existing.amount), transactions: String(existing.transactions) }
    case ReportKind.MonthlyAmountOnly:
      return { amount: String(existing.amount) }
    case ReportKind.MonthlyWithModules:
      return {
        amount: String(existing.amount),
        transactions: String(existing.transactions),
        modulesAmount: String(existing.modulesAmount),
        modulesTransactions: String(existing.modulesTransactions),
      }
    case ReportKind.MonthlyDaily: {
      const total = daysInPeriod(period)
      const values: MonthlyDailyFormValues = {}
      for (let n = 1; n <= total; n++) {
        values[n] = { amount: '0', transactions: '0' }
      }
      for (const day of existing.days) {
        const dayOfMonth = day.date.getUTCDate()
        values[dayOfMonth] = { amount: String(day.amount), transactions: String(day.transactions) }
      }
      return values
    }
  }
}


const valuesFromFormData = (kind: ReportKind, formData: FormData, period: Period): Record<string, string> | MonthlyDailyFormValues => {
  if (kind === ReportKind.MonthlyDaily) {
    return dailyValuesFromFormData(formData, period)
  }
  const get = (k: string) => formData.get(k)?.toString() ?? ''
  if (kind === ReportKind.MonthlyWithModules) {
    return {
      amount: get('amount'),
      transactions: get('transactions'),
      modulesAmount: get('modulesAmount'),
      modulesTransactions: get('modulesTransactions'),
    }
  }
  if (kind === ReportKind.MonthlyAmountOnly) {
    return { amount: get('amount') }
  }
  return { amount: get('amount'), transactions: get('transactions') }
}


const parseForKind = (
  kind: ReportKind,
  formData: FormData,
  tenantId: number,
  period: Period,
): ParseResult<SaleInput> => {
  switch (kind) {
    case ReportKind.Monthly:
      return parseMonthlySaleForm(formData, tenantId, period)
    case ReportKind.MonthlyAmountOnly:
      return parseMonthlyAmountOnlyForm(formData, tenantId, period)
    case ReportKind.MonthlyWithModules:
      return parseMonthlyWithModulesForm(formData, tenantId, period)
    case ReportKind.MonthlyDaily:
      return parseMonthlyDailyForm(formData, tenantId, period)
  }
}


app.get('/monthly-py/year/:year/month/:month/tenant/:tenantId/sales-report/create/', async (c) => {
  const { tenantId, year, month } = c.req.param()
  const period = createPeriod(Number(month), Number(year))
  const tenant = TenantService.getTenantById(Number(tenantId))

  if (!tenant) {
    return c.json({ status: 'error', message: 'Tenant not found' }, 404)
  }

  const url = salesReportHref(period, tenant.id)
  const backHref = tenantListHref(period)
  const existing = SaleService.findExisting(tenant, period)
  const values = existing ? valuesFromExisting(existing, period) : emptyValuesFor(tenant.reportKind, period)

  return c.html(
    <Layout backHref={backHref} currentUsername={c.get('session').get('username') ?? undefined}>
      <div class="mx-auto max-w-3xl space-y-6">
        <div class="space-y-1.5">
          <p class="caption">{existing ? 'Editar reporte' : 'Nuevo reporte'}</p>
          <h1 class="text-2xl font-semibold tracking-tight sm:text-3xl">Reporte de ventas</h1>
          <p class="text-sm text-base-content/60">
            {tenant.tenantName} — {monthNameEs(period.month)} {period.year}
          </p>
        </div>
        {existing && (
          <div class="flex items-start gap-3 rounded-box border border-info/30 bg-info/10 px-4 py-3 text-sm text-base-content/80">
            <span aria-hidden="true" class="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-info/20 text-info">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="size-3.5">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 16v-4M12 8h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </span>
            <span>Estás editando un reporte existente para este período.</span>
          </div>
        )}
        <div class="card-surface p-6 sm:p-8">
          {renderFormForKind(tenant.reportKind, url, period, values, {})}
        </div>
      </div>
    </Layout>
  )
})


app.post('/monthly-py/year/:year/month/:month/tenant/:tenantId/sales-report/create/', async (c) => {
  const { tenantId, year, month } = c.req.param()
  const period = createPeriod(Number(month), Number(year))
  const tenant = TenantService.getTenantById(Number(tenantId))
  const formData = await c.req.formData()

  if (!tenant) {
    return c.json({ status: 'error', message: 'Tenant not found' }, 404)
  }

  const url = salesReportHref(period, tenant.id)
  const backHref = tenantListHref(period)
  const result = parseForKind(tenant.reportKind, formData, tenant.id, period)

  if (!result.ok) {
    return c.html(
      <Layout backHref={backHref} currentUsername={c.get('session').get('username') ?? undefined}>
        <div class="mx-auto max-w-3xl space-y-6">
          <div class="space-y-1.5">
            <p class="caption">Editar reporte</p>
            <h1 class="text-2xl font-semibold tracking-tight sm:text-3xl">Reporte de ventas</h1>
            <p class="text-sm text-base-content/60">
              {tenant.tenantName} — {monthNameEs(period.month)} {period.year}
            </p>
          </div>
          <div class="card-surface p-6 sm:p-8">
            {renderFormForKind(
              tenant.reportKind,
              url,
              period,
              valuesFromFormData(tenant.reportKind, formData, period),
              result.errors,
            )}
          </div>
        </div>
      </Layout>
    )
  }

  SaleService.store(result.data, c.get('session').get('username')!)
  return c.redirect(tenantListHref(period))
})


export default app
