import type { FC } from 'hono/jsx'
import { Field, FormBanner, FormFooter } from './_form-helpers'


type MonthlyWithModulesFormProps = {
  url: string
  values: {
    amount: string
    transactions: string
    modulesAmount: string
    modulesTransactions: string
  }
  errors: {
    amount?: string
    transactions?: string
    modulesAmount?: string
    modulesTransactions?: string
    nonfield?: string
  }
}

export const MonthlyWithModulesForm: FC<MonthlyWithModulesFormProps> = ({ url, values, errors }) => {
  return (
    <form action={url} method="post" class="flex flex-col gap-5">
      <Field
        label="Monto de ventas"
        name="amount"
        type="number"
        placeholder="0.00"
        required
        step="0.01"
        min="0"
        value={values.amount}
        error={errors?.amount}
        numeric
      />
      <Field
        label="Número de transacciones"
        name="transactions"
        type="number"
        placeholder="0"
        required
        step="1"
        min="0"
        value={values.transactions}
        error={errors?.transactions}
        numeric
      />

      <div class="divider-eyebrow" aria-hidden="true">Módulos</div>

      <Field
        label="Monto de ventas de módulos"
        name="modulesAmount"
        type="number"
        placeholder="0.00"
        required
        step="0.01"
        min="0"
        value={values.modulesAmount}
        error={errors?.modulesAmount}
        numeric
      />
      <Field
        label="Número de transacciones de módulos"
        name="modulesTransactions"
        type="number"
        placeholder="0"
        required
        step="1"
        min="0"
        value={values.modulesTransactions}
        error={errors?.modulesTransactions}
        numeric
      />
      <FormBanner message={errors?.nonfield} tone="error" />
      <FormFooter />
    </form>
  )
}
