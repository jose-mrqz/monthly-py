import type { FC } from 'hono/jsx'
import { Field, FormBanner, FormFooter } from './_form-helpers'


type MonthlyAmountOnlyFormProps = {
  url: string
  values: {
    amount: string
  }
  errors: {
    amount?: string
    nonfield?: string
  }
}

export const MonthlyAmountOnlyForm: FC<MonthlyAmountOnlyFormProps> = ({ url, values, errors }) => {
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
      <FormBanner message={errors?.nonfield} tone="error" />
      <FormFooter />
    </form>
  )
}
