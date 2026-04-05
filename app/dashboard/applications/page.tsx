import { ApplicationsTable } from '@/components/applications-table'

export default function ApplicationsPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold">My Applications</h1>
        <p className="mt-1 text-muted-foreground">
          Track the status of all your job applications
        </p>
      </div>

      <ApplicationsTable />
    </div>
  )
}
