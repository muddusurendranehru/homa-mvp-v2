import AccessDenied from '@/components/AccessDenied'
import { checkStaffPageAccess } from '@/lib/staff-auth'
import StaffClient from './StaffClient'

export const dynamic = 'force-dynamic'

export default async function StaffPage() {
  const access = await checkStaffPageAccess()
  if (!access.ok) {
    return <AccessDenied title={access.title} message={access.message} />
  }
  return <StaffClient />
}
