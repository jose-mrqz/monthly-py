import type { FC } from 'hono/jsx'
import { Tenant } from '../types';

type TenantRowProps = {
  tenant: Tenant,
  url: string,
  hasReport: boolean
}

export const TenantRow: FC<TenantRowProps> = ({ tenant, url, hasReport }) => {
  return (
    <tr class="hover:bg-base-200/40">
      <td class="font-medium text-base-content">{tenant.tenantName}</td>
      <td class="tnum text-base-content/70">{tenant.documentNumber}</td>
      <td class="text-base-content/80">{tenant.brandName}</td>
      <td class="text-base-content/70">{tenant.locationName}</td>
      <td class="text-center">
        {hasReport ? (
          <span class="badge badge-success badge-sm gap-1">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="size-3.5">
              <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
            </svg>
            Reportado
          </span>
        ) : (
          <span class="badge badge-ghost badge-sm text-base-content/40">Pendiente</span>
        )}
      </td>
      <td class="text-right">
        <a href={url} class="btn btn-primary btn-sm normal-case">
          Editar reporte
          <span aria-hidden="true">→</span>
        </a>
      </td>
    </tr>
  )
}
