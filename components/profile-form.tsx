'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Spinner } from '@/components/ui/spinner'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  UserIcon,
  MailIcon,
  CalendarIcon,
  FileTextIcon,
  UploadIcon,
  EyeIcon,
  CheckCircleIcon,
  AlertCircleIcon,
} from 'lucide-react'
import type { User } from '@/lib/types'

export function ProfileForm({ user }: { user: User }) {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [name, setName] = useState(user.name)
  const [birthDate, setBirthDate] = useState(user.birthDate || '')
  const [isUpdating, setIsUpdating] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [isOpeningResume, setIsOpeningResume] = useState(false)
  const [message, setMessage] = useState<{
    type: 'success' | 'error'
    text: string
  } | null>(null)

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setMessage(null)
    setIsUpdating(true)

    try {
      const response = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, birthDate }),
      })

      const data = await response.json()

      if (data.success) {
        setMessage({ type: 'success', text: 'Profile updated successfully' })
        router.refresh()
      } else {
        setMessage({ type: 'error', text: data.error || 'Failed to update profile' })
      }
    } catch {
      setMessage({ type: 'error', text: 'An error occurred' })
    } finally {
      setIsUpdating(false)
    }
  }

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.type !== 'application/pdf') {
      setMessage({ type: 'error', text: 'Please upload a PDF file' })
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage({ type: 'error', text: 'File size must be less than 5MB' })
      return
    }

    setMessage(null)
    setIsUploading(true)

    try {
      const formData = new FormData()
      formData.append('file', file)

      // Upload file through server to avoid browser-to-S3 CORS issues
      const uploadResponse = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })

      const uploadData = await uploadResponse.json()

      if (!uploadData.success) {
        throw new Error(uploadData.error)
      }

      // Update user profile with resume URL
      const profileResponse = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resumeUrl: uploadData.key }),
      })

      const profileData = await profileResponse.json()

      if (profileData.success) {
        setMessage({ type: 'success', text: 'Resume uploaded successfully' })
        router.refresh()
      } else {
        throw new Error(profileData.error)
      }
    } catch (error) {
      console.error('Upload error:', error)
      setMessage({
        type: 'error',
        text: 'Failed to upload resume. Please try again.',
      })
    } finally {
      setIsUploading(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const handleViewResume = async () => {
    setMessage(null)
    setIsOpeningResume(true)

    try {
      const response = await fetch('/api/resume')
      const data = await response.json()

      if (!data.success || !data.url) {
        throw new Error(data.error || 'Failed to get resume link')
      }

      window.open(data.url, '_blank', 'noopener,noreferrer')
    } catch {
      setMessage({ type: 'error', text: 'Failed to open resume. Please try again.' })
    } finally {
      setIsOpeningResume(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {message && (
        <Alert variant={message.type === 'error' ? 'destructive' : 'default'}>
          {message.type === 'error' ? (
            <AlertCircleIcon className="h-4 w-4" />
          ) : (
            <CheckCircleIcon className="h-4 w-4" />
          )}
          <AlertDescription>{message.text}</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Profile Information</CardTitle>
          <CardDescription>
            Update your personal information and profile settings
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-6 flex items-center gap-4">
            <Avatar className="h-20 w-20">
              <AvatarFallback className="text-xl">
                {getInitials(user.name)}
              </AvatarFallback>
            </Avatar>
            <div>
              <h3 className="text-lg font-semibold">{user.name}</h3>
              <p className="text-sm text-muted-foreground">{user.email}</p>
            </div>
          </div>

          <form onSubmit={handleUpdateProfile} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="name" className="flex items-center gap-2">
                <UserIcon className="h-4 w-4" />
                Full Name
              </Label>
              <Input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={isUpdating}
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label className="flex items-center gap-2">
                <MailIcon className="h-4 w-4" />
                Email
              </Label>
              <Input type="email" value={user.email} disabled />
              <p className="text-xs text-muted-foreground">
                Email cannot be changed
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="birthDate" className="flex items-center gap-2">
                <CalendarIcon className="h-4 w-4" />
                Birth Date
              </Label>
              <Input
                id="birthDate"
                type="date"
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                disabled={isUpdating}
              />
            </div>

            <Button type="submit" disabled={isUpdating} className="w-fit">
              {isUpdating ? (
                <>
                  <Spinner className="mr-2" />
                  Updating...
                </>
              ) : (
                'Update Profile'
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileTextIcon className="h-5 w-5" />
            Resume
          </CardTitle>
          <CardDescription>
            Upload your resume to quickly apply for jobs
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-4">
            {user.resumeUrl ? (
              <div className="flex items-center gap-3 rounded-lg border bg-muted/30 p-4">
                <FileTextIcon className="h-8 w-8 text-primary" />
                <div className="flex-1">
                  <p className="font-medium">Resume uploaded</p>
                  <p className="text-sm text-muted-foreground">
                    Your resume is ready to be shared with employers
                  </p>
                </div>
                <CheckCircleIcon className="h-5 w-5 text-green-500" />
              </div>
            ) : (
              <div className="flex items-center gap-3 rounded-lg border border-dashed p-4">
                <FileTextIcon className="h-8 w-8 text-muted-foreground" />
                <div>
                  <p className="font-medium">No resume uploaded</p>
                  <p className="text-sm text-muted-foreground">
                    Upload a PDF file (max 5MB)
                  </p>
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              {user.resumeUrl && (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={handleViewResume}
                  disabled={isOpeningResume}
                >
                  {isOpeningResume ? (
                    <>
                      <Spinner className="mr-2" />
                      Opening...
                    </>
                  ) : (
                    <>
                      <EyeIcon className="mr-2 h-4 w-4" />
                      View Resume
                    </>
                  )}
                </Button>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf"
                onChange={handleFileSelect}
                className="hidden"
                id="resume-upload"
              />
              <Button
                type="button"
                variant={user.resumeUrl ? 'outline' : 'default'}
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
              >
                {isUploading ? (
                  <>
                    <Spinner className="mr-2" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <UploadIcon className="mr-2 h-4 w-4" />
                    {user.resumeUrl ? 'Upload New Resume' : 'Upload Resume'}
                  </>
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
