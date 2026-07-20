import type { FC } from 'hono/jsx'
import { FormBanner, FormFooter, FieldError } from './_form-helpers'


export type MonthlyDailyFormValues = Record<number, { amount: string; transactions: string }>


type MonthlyDailyFormProps = {
    url: string
    daysInPeriod: number
    values: MonthlyDailyFormValues
    errors: {
        nonfield?: string
    } & Record<string, string | undefined>
}


export const MonthlyDailyForm: FC<MonthlyDailyFormProps> = ({ url, daysInPeriod, values, errors }) => {
    const days = []
    for (let n = 1; n <= daysInPeriod; n++) {
        const amountError = errors[`days.${n}.amount`]
        const transactionsError = errors[`days.${n}.transactions`]
        const value = values[n] ?? { amount: '', transactions: '' }
        days.push(
            <tr class="hover:bg-base-200/40">
                <td class="font-medium text-base-content whitespace-nowrap tnum">{`Día ${n}`}</td>
                <td>
                    <input
                        type="number"
                        name={`days[${n}].amount`}
                        placeholder="0.00"
                        min="0"
                        step="0.01"
                        class={`input input-bordered input-sm w-full tnum ${amountError ? 'input-error' : ''}`}
                        value={value.amount}
                    />
                    <FieldError message={amountError} />
                </td>
                <td>
                    <input
                        type="number"
                        name={`days[${n}].transactions`}
                        placeholder="0"
                        min="0"
                        step="1"
                        class={`input input-bordered input-sm w-full tnum ${transactionsError ? 'input-error' : ''}`}
                        value={value.transactions}
                    />
                    <FieldError message={transactionsError} />
                </td>
            </tr>
        )
    }

    return (
        <form action={url} method="post" class="flex flex-col gap-5">
            <p class="text-sm text-base-content/70">
              Registra las ventas de cada día del mes. Deja el campo en 0 si no hubo ventas.
            </p>
            <div class="overflow-x-auto card-surface">
                <table class="table">
                    <thead>
                        <tr class="bg-base-200/50">
                            <th class="caption text-left">Día</th>
                            <th class="caption text-left">Monto (0 si no hubo ventas)</th>
                            <th class="caption text-left">Transacciones (0 si no hubo ventas)</th>
                        </tr>
                    </thead>
                    <tbody class="[&>tr+tr]:border-t [&>tr+tr]:border-base-300">
                        {days}
                    </tbody>
                </table>
            </div>
            <FormBanner message={errors?.nonfield} tone="error" />
            <FormFooter />
        </form>
    )
}
