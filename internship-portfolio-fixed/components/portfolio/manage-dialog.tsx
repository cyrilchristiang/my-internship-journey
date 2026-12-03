'use client'

import { useState } from 'react'
import { Plus } from 'lucide-react'
import {
  deleteReport,
  saveProfile,
  uploadPhoto,
  type PortfolioData,
  type Profile,
  type WeeklyReport,
} from '@/lib/portfolio'
import { Modal } from './modal'
import { dangerButton, outlineButton, primaryButton, TextAreaField, TextField } from './fields'

const PROFILE_FIELDS: [keyof Profile, string][] = [
  ['name', 'Name'],
  ['course', 'Course / Year'],
  ['school', 'School'],
  ['office', 'Office / Organization'],
  ['duration', 'Internship Duration'],
  ['about', 'About Me'],
  ['objectives', 'Objectives'],
]

type Props = {
  open: boolean
  data: PortfolioData
  userId: string
  onClose: () => void
  onChanged: () => Promise<unknown>
  onAddReport: () => void
  onEditReport: (report: WeeklyReport) => void
}

export function ManageDialog({
  open,
  data,
  userId,
  onClose,
  onChanged,
  onAddReport,
  onEditReport,
}: Props) {
  const [status, setStatus] = useState('')
  const [pending, setPending] = useState(false)

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    setPending(true)
    setStatus('Saving profile…')
    try {
      const values: Partial<Profile> = {}
      for (const [key] of PROFILE_FIELDS) {
        ;(values as Record<string, string>)[key] = String(form.get(key) ?? '')
      }
      const profileImage = form.get('profile_image') as File | null
      const heroImage = form.get('hero_image') as File | null
      const selectedPhotos = [profileImage, heroImage].filter(
        (file): file is File => Boolean(file && file.size > 0),
      )
      const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']
      for (const file of selectedPhotos) {
        if (!allowedTypes.includes(file.type)) {
          throw new Error(`\"${file.name}\" is not a supported image. Choose JPG, PNG, or WEBP.`)
        }
        if (file.size > 8 * 1024 * 1024) {
          throw new Error(`\"${file.name}\" is larger than 8 MB. Please choose a smaller image.`)
        }
      }

      values.profile_image_path = data.profile.profile_image_path
      values.hero_image_path = data.profile.hero_image_path
      if (profileImage && profileImage.size > 0) {
        setStatus('Uploading profile photo…')
        values.profile_image_path = await uploadPhoto(userId, profileImage)
      }
      if (heroImage && heroImage.size > 0) {
        setStatus('Uploading featured photo…')
        values.hero_image_path = await uploadPhoto(userId, heroImage)
      }
      setStatus('Saving profile details…')
      await saveProfile(values)
      await onChanged()
      setStatus('Profile saved.')
    } catch (err) {
      setStatus(err instanceof Error ? err.message : 'Could not save profile.')
    } finally {
      setPending(false)
    }
  }

  async function onDelete(report: WeeklyReport) {
    if (!confirm(`Delete week ${report.week_number} and its photos?`)) return
    try {
      await deleteReport(report)
      await onChanged()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Could not delete report.')
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Manage portfolio">
      <h3 className="mb-3 text-lg font-semibold">Profile details</h3>
      <form
        key={open ? 'open' : 'closed'}
        onSubmit={onSubmit}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2"
      >
        {PROFILE_FIELDS.map(([key, label]) => (
          <TextAreaField
            key={key}
            label={label}
            name={key}
            defaultValue={(data.profile[key] as string | null) ?? ''}
          />
        ))}
        <TextField
          label="Profile photo"
          name="profile_image"
          type="file"
          accept="image/jpeg,image/png,image/webp"
        />
        <TextField
          label="Featured photo"
          name="hero_image"
          type="file"
          accept="image/jpeg,image/png,image/webp"
        />
        <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
          <button type="submit" disabled={pending} className={primaryButton}>
            Save profile
          </button>
          <button type="button" onClick={onAddReport} className={outlineButton}>
            <Plus className="size-4" aria-hidden="true" />
            Add weekly report
          </button>
          <p role="status" className="text-sm text-muted-foreground">
            {status}
          </p>
        </div>
      </form>

      <hr className="my-6" />

      <h3 className="mb-3 text-lg font-semibold">Weekly reports</h3>
      {data.reports.length === 0 ? (
        <p className="text-muted-foreground">No reports yet.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {data.reports.map((w) => (
            <li
              key={w.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-background p-4"
            >
              <div>
                <p className="font-semibold">
                  Week {w.week_number}: {w.title}
                </p>
                <p className="text-sm text-muted-foreground">{w.date_range}</p>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => onEditReport(w)} className={outlineButton}>
                  Edit
                </button>
                <button type="button" onClick={() => onDelete(w)} className={dangerButton}>
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  )
}
