'use client'

import { useState } from 'react'
import { saveReport, uploadPhoto, type WeeklyReport } from '@/lib/portfolio'
import { Modal } from './modal'
import { primaryButton, TextAreaField, TextField } from './fields'

const ACCEPT = 'image/jpeg,image/png,image/webp'

type Props = {
  open: boolean
  report: WeeklyReport | null
  nextWeek: number
  userId: string
  onClose: () => void
  onSaved: () => Promise<unknown>
}

export function ReportEditor(props: Props) {
  return (
    <Modal
      open={props.open}
      onClose={props.onClose}
      title={props.report ? 'Edit weekly report' : 'Add weekly report'}
    >
      {props.open && <ReportForm key={props.report?.id ?? 'new'} {...props} />}
    </Modal>
  )
}

function ReportForm({ report, nextWeek, userId, onClose, onSaved }: Props) {
  const [status, setStatus] = useState('')
  const [pending, setPending] = useState(false)
  const [galleryFiles, setGalleryFiles] = useState<{ file: File; caption: string }[]>([])

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const text = (k: string) => String(form.get(k) ?? '')
    setPending(true)
    setStatus('Saving report and uploading photos…')
    try {
      const cover = form.get('cover') as File | null
      const cover_photo_path =
        cover && cover.size > 0
          ? await uploadPhoto(userId, cover)
          : (report?.cover_photo_path ?? null)
      const uploaded = []
      for (const g of galleryFiles) {
        uploaded.push({ path: await uploadPhoto(userId, g.file), caption: g.caption })
      }
      await saveReport(
        report,
        {
          week_number: Number(form.get('week_number')),
          date_range: text('date_range'),
          title: text('title'),
          summary: text('summary'),
          daily_activities: text('daily_activities'),
          skills: text('skills'),
          challenges: text('challenges'),
          reflection: text('reflection'),
          cover_photo_path,
        },
        uploaded,
      )
      await onSaved()
      setStatus('Saved.')
      onClose()
    } catch (err) {
      setStatus(err instanceof Error ? err.message : 'Could not save report.')
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <TextField
        label="Week number"
        name="week_number"
        type="number"
        min={1}
        required
        defaultValue={report?.week_number ?? nextWeek}
      />
      <TextField label="Date range" name="date_range" defaultValue={report?.date_range ?? ''} />
      <TextField
        label="Week title"
        name="title"
        className="sm:col-span-2"
        defaultValue={report?.title ?? ''}
      />
      <TextAreaField
        label="Short summary"
        name="summary"
        className="sm:col-span-2"
        defaultValue={report?.summary ?? ''}
      />
      <TextField
        label="Cover photo"
        name="cover"
        type="file"
        accept={ACCEPT}
        className="sm:col-span-2"
      />
      <TextField
        label="Gallery photos"
        type="file"
        multiple
        accept={ACCEPT}
        className="sm:col-span-2"
        onChange={(e) =>
          setGalleryFiles([...(e.target.files ?? [])].map((file) => ({ file, caption: '' })))
        }
      />
      {galleryFiles.length > 0 && (
        <fieldset className="flex flex-col gap-3 rounded-xl border bg-background p-4 sm:col-span-2">
          <legend className="px-1 text-sm font-semibold">Photo captions</legend>
          {galleryFiles.map((g, i) => (
            <TextField
              key={`${g.file.name}-${i}`}
              label={g.file.name}
              value={g.caption}
              placeholder="Add a caption"
              onChange={(e) =>
                setGalleryFiles((prev) =>
                  prev.map((p, j) => (j === i ? { ...p, caption: e.target.value } : p)),
                )
              }
            />
          ))}
        </fieldset>
      )}
      <p className="text-sm text-muted-foreground sm:col-span-2">
        Existing photos are kept when editing. New gallery photos are added to this week.
      </p>
      <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
        <button type="submit" disabled={pending} className={primaryButton}>
          Save report
        </button>
        <p role="status" className="text-sm text-destructive">
          {status}
        </p>
      </div>
    </form>
  )
}
