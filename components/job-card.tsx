'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Spinner } from '@/components/ui/spinner'
import {
  MapPinIcon,
  BuildingIcon,
  BanknoteIcon,
  CalendarIcon,
} from 'lucide-react'
import type { Job } from '@/lib/types'

export function JobCard({ job }: { job: Job }) {
  const router = useRouter()
  const [isOpen, setIsOpen] = useState(false)
  const [coverLetter, setCoverLetter] = useState('')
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
          coverLetter,
          jobTitle: job.title,
          company: job.company,
          jobUrl: job.sourceUrl,
        }),
      })

      const data = await response.json()

      if (data.success) {
        setApplied(true)
        setIsOpen(false)
        setCoverLetter('')

        const targetUrl = data.application?.jobUrl || job.sourceUrl
        if (targetUrl) {
          window.location.href = targetUrl
          return
        }

        router.refresh()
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
    <Card className="flex flex-col">
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <CardTitle className="text-lg leading-tight line-clamp-2 wrap-break-word">{job.title}</CardTitle>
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
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="w-full" disabled={applied}>
              {applied ? 'Applied' : 'Apply Now'}
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Apply for {job.title}</DialogTitle>
              <DialogDescription>
                at {job.company} - {job.location}
              </DialogDescription>
            </DialogHeader>

            <div className="flex flex-col gap-4 py-4">
              <div>
                <h4 className="mb-2 font-medium">Requirements</h4>
                <ul className="list-inside list-disc space-y-1 text-sm text-muted-foreground">
                  {job.requirements.map((req, idx) => (
                    <li key={idx}>{req}</li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="coverLetter">Cover Letter (Optional)</Label>
                <Textarea
                  id="coverLetter"
                  placeholder="Tell the employer why you are a great fit for this role..."
                  rows={5}
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                />
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setIsOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleApply} disabled={isApplying}>
                {isApplying ? (
                  <>
                    <Spinner className="mr-2" />
                    Applying...
                  </>
                ) : (
                  'Submit Application'
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardFooter>
    </Card>
  )
}
