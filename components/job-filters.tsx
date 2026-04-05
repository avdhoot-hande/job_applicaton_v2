'use client'

import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { SearchIcon } from 'lucide-react'

interface JobFiltersProps {
  search: string
  type: string
  location: string
  onSearchChange: (value: string) => void
  onTypeChange: (value: string) => void
  onLocationChange: (value: string) => void
}

export function JobFilters({
  search,
  type,
  location,
  onSearchChange,
  onTypeChange,
  onLocationChange,
}: JobFiltersProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row">
      <div className="relative flex-1">
        <SearchIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search jobs, companies..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-9"
        />
      </div>

      <Select value={type} onValueChange={onTypeChange}>
        <SelectTrigger className="w-full sm:w-40">
          <SelectValue placeholder="Job Type" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Types</SelectItem>
          <SelectItem value="Full-time">Full-time</SelectItem>
          <SelectItem value="Part-time">Part-time</SelectItem>
          <SelectItem value="Contract">Contract</SelectItem>
          <SelectItem value="Remote">Remote</SelectItem>
        </SelectContent>
      </Select>

      <Input
        value={location}
        onChange={(e) => onLocationChange(e.target.value)}
        placeholder="Location (e.g. Remote, New York)"
        className="w-full sm:w-56"
      />
    </div>
  )
}
