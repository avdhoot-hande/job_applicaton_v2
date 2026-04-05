'use client'

import { useState, useEffect, useMemo } from 'react'
import { JobCard } from '@/components/job-card'
import { JobFilters } from '@/components/job-filters'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
} from '@/components/ui/empty'
import { SearchIcon } from 'lucide-react'
import type { Job } from '@/lib/types'

export function JobsList({ initialJobs }: { initialJobs: Job[] }) {
  const [jobs, setJobs] = useState<Job[]>(initialJobs)
  const [search, setSearch] = useState('')
  const [type, setType] = useState('all')
  const [location, setLocation] = useState('India')
  const [isLoading, setIsLoading] = useState(false)

  // Debounce search
  const [debouncedSearch, setDebouncedSearch] = useState(search)

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search)
    }, 300)
    return () => clearTimeout(timer)
  }, [search])

  // Fetch jobs when filters change
  useEffect(() => {
    const fetchJobs = async () => {
      if (!debouncedSearch.trim()) {
        setJobs([])
        setIsLoading(false)
        return
      }

      setIsLoading(true)
      try {
        const params = new URLSearchParams()
        if (debouncedSearch) params.set('search', debouncedSearch)
        if (type !== 'all') params.set('type', type)
        if (location.trim()) params.set('location', location.trim())

        const response = await fetch(`/api/jobs?${params}`)
        const data = await response.json()
        setJobs(data.jobs)
      } catch (error) {
        console.error('Failed to fetch jobs:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchJobs()
  }, [debouncedSearch, type, location])

  const jobCount = useMemo(() => jobs.length, [jobs])

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold">Find Your Next Opportunity</h1>
        <p className="mt-1 text-muted-foreground">
          {jobCount} {jobCount === 1 ? 'job' : 'jobs'} available
        </p>
      </div>

      <JobFilters
        search={search}
        type={type}
        location={location}
        onSearchChange={setSearch}
        onTypeChange={setType}
        onLocationChange={setLocation}
      />

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <JobCardSkeleton key={i} />
          ))}
        </div>
      ) : jobs.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <SearchIcon />
            </EmptyMedia>
            <EmptyTitle>
              {debouncedSearch.trim() ? 'No jobs found' : 'Search for jobs to begin'}
            </EmptyTitle>
            <EmptyDescription>
              {debouncedSearch.trim()
                ? 'Try another keyword or adjust filters'
                : 'No cards are shown until you search'}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {jobs.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
        </div>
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
