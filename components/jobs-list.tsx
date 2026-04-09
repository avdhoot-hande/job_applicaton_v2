'use client'

import { useState, useEffect, useMemo, useRef } from 'react'
import Link from 'next/link'
import { JobCard } from '@/components/job-card'
import { JobFilters } from '@/components/job-filters'
import { Skeleton } from '@/components/ui/skeleton'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
} from '@/components/ui/empty'
import { SearchIcon, FileWarningIcon, SparklesIcon } from 'lucide-react'
import type { Job } from '@/lib/types'

export function JobsList({
  initialJobs,
  hasResume,
}: {
  initialJobs: Job[]
  hasResume: boolean
}) {
  const BATCH_SIZE = 3

  const [jobs, setJobs] = useState<Job[]>(initialJobs)
  const [recommendedJobs, setRecommendedJobs] = useState<Job[]>([])
  const [search, setSearch] = useState('')
  const [type, setType] = useState('all')
  const [location, setLocation] = useState('India')
  const [isFetchingRecommended, setIsFetchingRecommended] = useState(false)
  const [isFetchingSearch, setIsFetchingSearch] = useState(false)
  const [inferredRole, setInferredRole] = useState('')
  const [visibleCount, setVisibleCount] = useState(BATCH_SIZE)
  const hasFetchedRecommendedRef = useRef(false)
  const searchAbortRef = useRef<AbortController | null>(null)

  // Debounce search
  const [debouncedSearch, setDebouncedSearch] = useState(search)

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search)
    }, 300)
    return () => clearTimeout(timer)
  }, [search])

  useEffect(() => {
    setVisibleCount(Math.min(BATCH_SIZE, jobs.length))
  }, [jobs])

  useEffect(() => {
    const fetchRecommendedJobs = async () => {
      if (!hasResume) {
        setRecommendedJobs([])
        setJobs([])
        setInferredRole('')
        hasFetchedRecommendedRef.current = false
        return
      }

      if (hasFetchedRecommendedRef.current) {
        return
      }

      hasFetchedRecommendedRef.current = true

      setIsFetchingRecommended(true)

      try {
        const response = await fetch('/api/jobs/recommended')
        const data = await response.json()

        if (data.success) {
          const items = (data.jobs || []) as Job[]
          setRecommendedJobs(items)
          setJobs(items)
          setInferredRole(data.inferredRole || '')
        }
      } catch (error) {
        console.error('Failed to fetch recommended jobs:', error)
      } finally {
        setIsFetchingRecommended(false)
      }
    }

    fetchRecommendedJobs()
  }, [hasResume])

  // Fetch jobs when filters change
  useEffect(() => {
    const fetchJobs = async () => {
      const trimmedSearch = debouncedSearch.trim()

      if (!debouncedSearch.trim()) {
        if (hasResume && isFetchingRecommended) {
          return
        }

        const byType = recommendedJobs.filter((job) => type === 'all' || job.type === type)

        if (!location.trim()) {
          setJobs(byType)
          return
        }

        const byTypeAndLocation = byType.filter((job) => {
          return (
            job.location.toLowerCase().includes(location.trim().toLowerCase()) ||
            job.type === 'Remote'
          )
        })

        // If location filter is too strict, keep recommendations visible instead of showing a blank page.
        setJobs(byTypeAndLocation.length > 0 ? byTypeAndLocation : byType)
        return
      }

      if (trimmedSearch.length < 2) {
        setJobs([])
        setIsFetchingSearch(false)
        return
      }

      searchAbortRef.current?.abort()
      const controller = new AbortController()
      searchAbortRef.current = controller

      setIsFetchingSearch(true)
      try {
        const params = new URLSearchParams()
        params.set('search', trimmedSearch)
        if (type !== 'all') params.set('type', type)
        if (location.trim()) params.set('location', location.trim())

        const response = await fetch(`/api/jobs?${params}`, {
          signal: controller.signal,
        })
        const data = await response.json()
        setJobs(data.jobs || [])
      } catch (error) {
        if (error instanceof Error && error.name !== 'AbortError') {
          console.error('Failed to fetch jobs:', error)
        }
      } finally {
        if (searchAbortRef.current === controller) {
          setIsFetchingSearch(false)
          searchAbortRef.current = null
        }
      }
    }

    fetchJobs()

    return () => {
      searchAbortRef.current?.abort()
    }
  }, [debouncedSearch, type, location, recommendedJobs, hasResume, isFetchingRecommended])

  const jobCount = useMemo(() => jobs.length, [jobs])
  const isLoading = isFetchingRecommended || isFetchingSearch
  const visibleJobs = useMemo(() => jobs.slice(0, visibleCount), [jobs, visibleCount])

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold">Find Your Next Opportunity</h1>
        <p className="mt-1 text-muted-foreground">
          {jobCount} {jobCount === 1 ? 'job' : 'jobs'} available
        </p>
        {!isLoading && jobCount > 0 && visibleCount < jobCount && (
          <p className="mt-1 text-xs text-muted-foreground">
            Showing {visibleCount} of {jobCount} jobs
          </p>
        )}
      </div>

      {!hasResume && (
        <Alert>
          <FileWarningIcon className="h-4 w-4" />
          <AlertTitle>Upload resume to get personalized jobs</AlertTitle>
          <AlertDescription>
            Resume-based recommendations are available after upload. Go to{' '}
            <Link href="/dashboard/profile" className="font-medium underline">
              Profile
            </Link>{' '}
            and upload your resume first.
          </AlertDescription>
        </Alert>
      )}

      {hasResume && inferredRole && !debouncedSearch.trim() && (
        <Alert>
          <SparklesIcon className="h-4 w-4" />
          <AlertTitle>Recommended from your resume</AlertTitle>
          <AlertDescription>
            Showing jobs matched to your profile as a {inferredRole}.
          </AlertDescription>
        </Alert>
      )}

      <JobFilters
        search={search}
        type={type}
        location={location}
        onSearchChange={setSearch}
        onTypeChange={setType}
        onLocationChange={setLocation}
      />

      {isLoading ? (
        jobs.length === 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <JobCardSkeleton key={i} />
            ))}
          </div>
        ) : (
          <>
            <p className="text-sm text-muted-foreground">Updating results...</p>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {visibleJobs.map((job, index) => (
                <JobCard key={`${job.id}-${index}`} job={job} />
              ))}
            </div>
          </>
        )
      ) : jobs.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <SearchIcon />
            </EmptyMedia>
            <EmptyTitle>
              {debouncedSearch.trim()
                ? 'No jobs found'
                : hasResume
                  ? 'No recommended jobs found yet'
                  : 'Search for jobs to begin'}
            </EmptyTitle>
            <EmptyDescription>
              {debouncedSearch.trim()
                ? 'Try another keyword or adjust filters'
                : hasResume
                  ? 'We are trying to find matches from your resume. Try again in a moment or search manually.'
                  : 'No cards are shown until you search'}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visibleJobs.map((job, index) => (
              <JobCard key={`${job.id}-${index}`} job={job} />
            ))}
          </div>
          {visibleCount < jobCount && (
            <div className="flex justify-center">
              <Button
                variant="outline"
                onClick={() => setVisibleCount((count) => Math.min(count + BATCH_SIZE, jobCount))}
              >
                Load {Math.min(BATCH_SIZE, jobCount - visibleCount)} more jobs
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  )
}

function JobCardSkeleton() {
  return (
    <div className="flex flex-col rounded-xl border bg-card p-6">
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1">
          <Skeleton className="h-5 w-3/4" />
          <Skeleton className="mt-2 h-4 w-1/2" />
        </div>
        <Skeleton className="h-5 w-16" />
      </div>
      <div className="mt-4 space-y-2">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-4 w-28" />
      </div>
      <Skeleton className="mt-4 h-16 w-full" />
      <Skeleton className="mt-6 h-9 w-full" />
    </div>
  )
}
