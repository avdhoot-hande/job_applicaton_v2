import { JobsList } from '@/components/jobs-list'
import { getCurrentUser } from '@/lib/session'

export default async function DashboardPage() {
  const user = await getCurrentUser()

  return <JobsList initialJobs={[]} hasResume={Boolean(user?.resumeUrl)} />
}
