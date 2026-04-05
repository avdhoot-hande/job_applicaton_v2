import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/session'
import { ProfileForm } from '@/components/profile-form'

export default async function ProfilePage() {
  const user = await getCurrentUser()

  if (!user) {
    redirect('/login')
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold">Profile Settings</h1>
        <p className="mt-1 text-muted-foreground">
          Manage your account settings and resume
        </p>
      </div>

      <div className="max-w-2xl">
        <ProfileForm user={user} />
      </div>
    </div>
  )
}
