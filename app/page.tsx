import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { getCurrentUser } from '@/lib/session'
import {
  BriefcaseIcon,
  SearchIcon,
  FileTextIcon,
  TrendingUpIcon,
} from 'lucide-react'

export default async function HomePage() {
  const user = await getCurrentUser()

  return (
    <div className="flex min-h-svh flex-col">
      {/* Header */}
      <header className="border-b bg-background">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary">
              <BriefcaseIcon className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="text-xl font-semibold">JobBoard</span>
          </Link>

          <nav className="flex items-center gap-4">
            {user ? (
              <Button asChild>
                <Link href="/dashboard">Dashboard</Link>
              </Button>
            ) : (
              <>
                <Button variant="ghost" asChild>
                  <Link href="/login">Sign in</Link>
                </Button>
                <Button asChild>
                  <Link href="/signup">Get started</Link>
                </Button>
              </>
            )}
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="mx-auto max-w-7xl px-4 py-20 text-center">
          <h1 className="text-balance text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            Find Your Next{' '}
            <span className="text-primary">Career Opportunity</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-pretty text-lg text-muted-foreground">
            Discover thousands of job opportunities from top companies. Create
            your profile, upload your resume, and start applying today.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Button size="lg" asChild>
              <Link href={user ? '/dashboard' : '/signup'}>
                {user ? 'Browse Jobs' : 'Start Searching'}
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href={user ? '/dashboard/applications' : '/login'}>
                {user ? 'View Applications' : 'Sign In'}
              </Link>
            </Button>
          </div>
        </section>

        {/* Features Section */}
        <section className="border-t bg-muted/30">
          <div className="mx-auto max-w-7xl px-4 py-20">
            <h2 className="text-center text-3xl font-bold">
              Everything You Need to Land Your Dream Job
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-center text-muted-foreground">
              Our platform provides all the tools you need to streamline your
              job search and application process.
            </p>

            <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              <FeatureCard
                icon={SearchIcon}
                title="Smart Job Search"
                description="Filter jobs by location, type, and salary to find the perfect match for your skills and preferences."
              />
              <FeatureCard
                icon={FileTextIcon}
                title="Resume Management"
                description="Upload and manage your resume securely. Share it with potential employers with a single click."
              />
              <FeatureCard
                icon={TrendingUpIcon}
                title="Application Tracking"
                description="Keep track of all your job applications in one place. Never miss an update on your application status."
              />
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="border-t">
          <div className="mx-auto max-w-7xl px-4 py-20">
            <div className="grid gap-8 sm:grid-cols-3">
              <StatCard number="10,000+" label="Active Jobs" />
              <StatCard number="5,000+" label="Companies Hiring" />
              <StatCard number="50,000+" label="Successful Placements" />
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="border-t bg-primary text-primary-foreground">
          <div className="mx-auto max-w-7xl px-4 py-16 text-center">
            <h2 className="text-3xl font-bold">
              Ready to Take the Next Step in Your Career?
            </h2>
            <p className="mx-auto mt-4 max-w-xl opacity-90">
              Join thousands of professionals who have found their dream jobs
              through JobBoard.
            </p>
            <Button
              size="lg"
              variant="secondary"
              className="mt-8"
              asChild
            >
              <Link href={user ? '/dashboard' : '/signup'}>
                {user ? 'Go to Dashboard' : 'Create Your Account'}
              </Link>
            </Button>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t bg-muted/30">
        <div className="mx-auto max-w-7xl px-4 py-8">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <div className="flex items-center gap-2">
              <div className="flex h-6 w-6 items-center justify-center rounded bg-primary">
                <BriefcaseIcon className="h-3 w-3 text-primary-foreground" />
              </div>
              <span className="font-semibold">JobBoard</span>
            </div>
            <p className="text-sm text-muted-foreground">
              2026 JobBoard. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}

function FeatureCard({
  icon: Icon,
  title,
  description,
}: {
  icon: React.ComponentType<{ className?: string }>
  title: string
  description: string
}) {
  return (
    <div className="rounded-lg border bg-card p-6">
      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
        <Icon className="h-5 w-5 text-primary" />
      </div>
      <h3 className="mt-4 text-lg font-semibold">{title}</h3>
      <p className="mt-2 text-sm text-muted-foreground">{description}</p>
    </div>
  )
}

function StatCard({ number, label }: { number: string; label: string }) {
  return (
    <div className="text-center">
      <div className="text-4xl font-bold text-primary">{number}</div>
      <div className="mt-2 text-muted-foreground">{label}</div>
    </div>
  )
}
