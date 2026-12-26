import AccessDenied from '@/components/AccessDenied'
import { checkAdminPageAccess } from '@/lib/staff-auth'
import LabRedeemClient from './LabRedeemClient'

export const dynamic = 'force-dynamic'

export default async function LabRedeemPage() {
  const access = await checkAdminPageAccess()
  if (!access.ok) {
    return <AccessDenied title={access.title} message={access.message} />
  }
  return <LabRedeemClient />
}
