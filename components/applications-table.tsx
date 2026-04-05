'use client'

import { useState, useEffect } from 'react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
} from '@/components/ui/empty'
import { Button } from '@/components/ui/button'
import { FileTextIcon, Trash2Icon } from 'lucide-react'
import type { Application, ApplicationStatus } from '@/lib/types'

export function ApplicationsTable() {
  const [applications, setApplications] = useState<Application[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [removingId, setRemovingId] = useState<string | null>(null)

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const response = await fetch('/api/applications')
        const data = await response.json()
        if (data.success) {
          setApplications(data.applications)
        }
      } catch (error) {
        console.error('Failed to fetch applications:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchApplications()
  }, [])

  const getStatusBadge = (status: ApplicationStatus) => {
    switch (status) {
      case 'pending':
        return <Badge variant="secondary">Pending</Badge>
      case 'reviewing':
        return <Badge variant="outline">Reviewing</Badge>
      case 'interview':
        return <Badge className="bg-blue-500 text-white">Interview</Badge>
      case 'offer':
        return <Badge className="bg-green-500 text-white">Offer</Badge>
      case 'rejected':
        return <Badge variant="destructive">Rejected</Badge>
      default:
        return <Badge variant="secondary">{status}</Badge>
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

  const handleRemoveApplication = async (applicationId: string) => {
    setRemovingId(applicationId)
    try {
      const response = await fetch(`/api/applications?id=${applicationId}`, {
        method: 'DELETE',
      })
      const data = await response.json()

      if (data.success) {
        setApplications((prev) => prev.filter((item) => item.id !== applicationId))
      }
    } catch (error) {
      console.error('Failed to remove application:', error)
    } finally {
      setRemovingId(null)
    }
  }

  if (isLoading) {
    return (
      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Job Title</TableHead>
              <TableHead>Company</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Applied Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {[...Array(5)].map((_, i) => (
              <TableRow key={i}>
                <TableCell>
                  <Skeleton className="h-4 w-40" />
                </TableCell>
                <TableCell>
                  <Skeleton className="h-4 w-28" />
                </TableCell>
                <TableCell>
                  <Skeleton className="h-5 w-20" />
                </TableCell>
                <TableCell>
                  <Skeleton className="h-4 w-24" />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    )
  }

  if (applications.length === 0) {
    return (
      <Empty className="border">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <FileTextIcon />
          </EmptyMedia>
          <EmptyTitle>No applications yet</EmptyTitle>
          <EmptyDescription>
            Start applying to jobs to see your applications here
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }

  return (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Job Title</TableHead>
            <TableHead>Company</TableHead>
            <TableHead>Website</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Applied Date</TableHead>
            <TableHead className="text-right">Remove</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {applications.map((application) => (
            <TableRow key={application.id}>
              <TableCell className="font-medium">
                {application.jobTitle}
              </TableCell>
              <TableCell>{application.company}</TableCell>
              <TableCell>
                <Button
                  asChild
                  size="sm"
                  variant="outline"
                  disabled={!application.jobUrl}
                >
                  <a
                    href={application.jobUrl || '#'}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Go to website
                  </a>
                </Button>
              </TableCell>
              <TableCell>{getStatusBadge(application.status)}</TableCell>
              <TableCell className="text-muted-foreground">
                {formatDate(application.appliedAt)}
              </TableCell>
              <TableCell className="text-right">
                <Button
                  size="icon"
                  variant="destructive"
                  onClick={() => handleRemoveApplication(application.id)}
                  disabled={removingId === application.id}
                  aria-label="Remove application"
                >
                  <Trash2Icon className="h-4 w-4" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
