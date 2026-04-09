'use client'

import { useState } from 'react'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Spinner } from '@/components/ui/spinner'
import {
  MapPinIcon,
  BuildingIcon,
  BanknoteIcon,
  CalendarIcon,
} from 'lucide-react'
import type { Job } from '@/lib/types'

export function JobCard({ job }: { job: Job }) {
  const [isApplying, setIsApplying] = useState(false)
  const [applied, setApplied] = useState(false)

  const handleApply = async () => {
    setIsApplying(true)

    try {
      const response = await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobId: job.id,
          jobTitle: job.title,
          company: job.company,
          jobUrl: job.sourceUrl,
        }),
      })

      const data = await response.json()

      if (data.success) {
        setApplied(true)

        const targetUrl = data.application?.jobUrl || job.sourceUrl
        if (targetUrl) {
          window.location.assign(targetUrl)
          return
        }
      }
    } catch (error) {
      console.error('Apply error:', error)
    } finally {
      setIsApplying(false)
    }
  }

  const getTypeVariant = (type: Job['type']) => {
    switch (type) {
      case 'Full-time':
        return 'default'
      case 'Remote':
        return 'secondary'
      case 'Contract':
        return 'outline'
      case 'Part-time':
        return 'outline'
      default:
        return 'default'
    }
  }

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  }

  return (
    <Card className="flex flex-col overflow-hidden">
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <CardTitle className="line-clamp-2 max-w-full break-words text-lg leading-tight">
              {job.title}
            </CardTitle>
            <CardDescription className="mt-1 flex items-center gap-1">
              <BuildingIcon className="h-3 w-3 shrink-0" />
              <span className="truncate">{job.company}</span>
            </CardDescription>
          </div>
          <Badge variant={getTypeVariant(job.type)}>{job.type}</Badge>
        </div>
      </CardHeader>

      <CardContent className="flex-1">
        <div className="flex flex-col gap-2 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <MapPinIcon className="h-4 w-4 shrink-0" />
            <span>{job.location}</span>
          </div>
          {job.salary && (
            <div className="flex items-center gap-2">
              <BanknoteIcon className="h-4 w-4 shrink-0" />
              <span>{job.salary}</span>
            </div>
          )}
          <div className="flex items-center gap-2">
            <CalendarIcon className="h-4 w-4 shrink-0" />
            <span>Posted {formatDate(job.postedAt)}</span>
          </div>
        </div>

        <p className="mt-4 line-clamp-3 text-sm">{job.description}</p>
      </CardContent>

      <CardFooter>
        <Button className="w-full" disabled={applied || isApplying} onClick={handleApply}>
          {isApplying ? (
            <>
              <Spinner className="mr-2" />
              Applying...
            </>
          ) : applied ? (
            'Applied'
          ) : (
            'Apply Now'
          )}
        </Button>
      </CardFooter>
    </Card>
  )
}
