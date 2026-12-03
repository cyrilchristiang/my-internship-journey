import { getSupabase, PHOTO_BUCKET } from './supabase'

export type Profile = {
  id: number
  name: string | null
  course: string | null
  school: string | null
  office: string | null
  duration: string | null
  about: string | null
  objectives: string | null
  reflection: string | null
  profile_image_path: string | null
  hero_image_path: string | null
}

export type ReportPhoto = {
  id: string
  report_id: string
  storage_path: string
  caption: string | null
  sort_order: number
  url?: string
}

export type WeeklyReport = {
  id: string
  week_number: number
  date_range: string | null
  title: string | null
  summary: string | null
  daily_activities: string | null
  skills: string | null
  challenges: string | null
  reflection: string | null
  cover_photo_path: string | null
  coverUrl?: string
  photos: ReportPhoto[]
}

export type PortfolioData = {
  profile: Profile
  heroUrl?: string
  profileUrl?: string
  reports: WeeklyReport[]
}

async function signPaths(paths: string[]) {
  const unique = [...new Set(paths.filter(Boolean))]
  if (unique.length === 0) return new Map<string, string>()
  const { data, error } = await getSupabase()
    .storage.from(PHOTO_BUCKET)
    .createSignedUrls(unique, 3600)
  if (error || !data) return new Map<string, string>()
  const map = new Map<string, string>()
  for (const item of data) if (item.path && item.signedUrl) map.set(item.path, item.signedUrl)
  return map
}

export async function loadPortfolio(): Promise<PortfolioData> {
  const sb = getSupabase()
  const [p, r, ph] = await Promise.all([
    sb.from('site_profile').select('*').eq('id', 1).single(),
    sb.from('weekly_reports').select('*').order('week_number'),
    sb.from('report_photos').select('*').order('sort_order'),
  ])
  if (p.error) throw p.error
  if (r.error) throw r.error
  if (ph.error) throw ph.error

  const profile = p.data as Profile
  const photos = (ph.data ?? []) as ReportPhoto[]
  const rawReports = (r.data ?? []) as Omit<WeeklyReport, 'photos'>[]

  const urls = await signPaths([
    profile.hero_image_path ?? '',
    profile.profile_image_path ?? '',
    ...rawReports.map((w) => w.cover_photo_path ?? ''),
    ...photos.map((x) => x.storage_path),
  ])

  return {
    profile,
    heroUrl: urls.get(profile.hero_image_path ?? ''),
    profileUrl: urls.get(profile.profile_image_path ?? ''),
    reports: rawReports.map((w) => ({
      ...w,
      coverUrl: urls.get(w.cover_photo_path ?? ''),
      photos: photos
        .filter((x) => x.report_id === w.id)
        .map((x) => ({ ...x, url: urls.get(x.storage_path) })),
    })),
  }
}

async function optimizePhoto(file: File) {
  if (
    !['image/jpeg', 'image/png', 'image/webp', 'image/avif'].includes(file.type) ||
    typeof createImageBitmap === 'undefined'
  ) {
    return file
  }

  try {
    const bitmap = await createImageBitmap(file)
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height))
    if (scale === 1 && file.size <= 400_000) {
      bitmap.close()
      return file
    }

    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bitmap.width * scale)
    canvas.height = Math.round(bitmap.height * scale)
    const context = canvas.getContext('2d')
    if (!context) {
      bitmap.close()
      return file
    }
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    bitmap.close()

    const optimized = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/webp', 0.82),
    )
    if (!optimized || optimized.size >= file.size) return file

    const baseName = file.name.replace(/\.[^.]+$/, '') || 'photo'
    return new File([optimized], `${baseName}.webp`, { type: 'image/webp' })
  } catch {
    return file
  }
}

export async function uploadPhoto(userId: string, file: File) {
  if (!userId) {
    throw new Error('Your admin session has expired. Please sign in again, then retry the upload.')
  }
  if (!file || file.size === 0) {
    throw new Error('Please choose an image before saving.')
  }

  const optimized = await optimizePhoto(file)
  const ext = (optimized.name.split('.').pop() || 'jpg').toLowerCase()
  const path = `${userId}/${crypto.randomUUID()}.${ext}`
  const { error } = await getSupabase()
    .storage.from(PHOTO_BUCKET)
    .upload(path, optimized, { upsert: false, contentType: optimized.type })

  if (error) {
    const message = error.message || 'Unknown Supabase Storage error.'
    if (/bucket/i.test(message) && /not found|exist/i.test(message)) {
      throw new Error(`The Supabase Storage bucket \"${PHOTO_BUCKET}\" was not found. Create this bucket in Supabase Storage, then try again.`)
    }
    if (/row-level security|permission|not authorized|unauthorized/i.test(message)) {
      throw new Error(`Supabase blocked the photo upload because of Storage permissions. Check the INSERT policy for the \"${PHOTO_BUCKET}\" bucket. Details: ${message}`)
    }
    throw new Error(`Photo upload failed: ${message}`)
  }
  return path
}

export async function saveProfile(values: Partial<Profile>) {
  const { error } = await getSupabase().from('site_profile').upsert({ id: 1, ...values })
  if (error) throw error
}

export type ReportInput = Pick<
  WeeklyReport,
  | 'week_number'
  | 'date_range'
  | 'title'
  | 'summary'
  | 'daily_activities'
  | 'skills'
  | 'challenges'
  | 'reflection'
  | 'cover_photo_path'
>

export async function saveReport(
  existing: WeeklyReport | null,
  values: ReportInput,
  newPhotos: { path: string; caption: string }[],
) {
  const sb = getSupabase()
  const result = existing
    ? await sb.from('weekly_reports').update(values).eq('id', existing.id).select().single()
    : await sb.from('weekly_reports').insert(values).select().single()
  if (result.error) throw result.error
  const reportId = result.data.id as string
  const offset = existing?.photos.length ?? 0
  if (newPhotos.length > 0) {
    const { error } = await sb.from('report_photos').insert(
      newPhotos.map((p, i) => ({
        report_id: reportId,
        storage_path: p.path,
        caption: p.caption,
        sort_order: offset + i,
      })),
    )
    if (error) throw error
  }
}

export async function deleteReport(report: WeeklyReport) {
  const sb = getSupabase()
  const paths = [
    ...report.photos.map((p) => p.storage_path),
    ...(report.cover_photo_path ? [report.cover_photo_path] : []),
  ]
  if (paths.length > 0) await sb.storage.from(PHOTO_BUCKET).remove(paths)
  const { error } = await sb.from('weekly_reports').delete().eq('id', report.id)
  if (error) throw error
}
