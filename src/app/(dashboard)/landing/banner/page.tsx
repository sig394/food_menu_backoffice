'use client'

import { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useAuthStore } from '@/store'
import { landingService } from '@/features/landing/landing.service'
import { cn } from '@/lib/utils'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton/Skeleton'
import { ImageUploadField } from '@/components/dashboard/ImageUploadField'

// Hero renders full-bleed at up to full viewport width/height — anything
// smaller than this ends up upscaled and visibly soft on large monitors.
const MIN_WIDTH = 1600
const MIN_HEIGHT = 900

function getImageDimensions(file: File): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      resolve({ width: img.naturalWidth, height: img.naturalHeight })
      URL.revokeObjectURL(url)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('No se pudo leer la imagen'))
    }
    img.src = url
  })
}

const bannerSchema = z.object({
  kicker: z.string().max(150, 'Máximo 150 caracteres').optional().or(z.literal('')),
  title: z.string().max(150, 'Máximo 150 caracteres').optional().or(z.literal('')),
  tagline: z.string().max(200, 'Máximo 200 caracteres').optional().or(z.literal('')),
  subtitle: z.string().max(300, 'Máximo 300 caracteres').optional().or(z.literal('')),
  heroImage: z
    .any()
    .refine(
      (f) => !f || ['image/jpeg', 'image/png', 'image/webp'].includes(f?.type),
      'Solo JPG, PNG o WEBP',
    )
    .refine((f) => !f || f?.size <= 5 * 1024 * 1024, 'Máximo 5 MB')
    .optional(),
})

type BannerFormValues = z.infer<typeof bannerSchema>

export default function LandingBannerPage() {
  const accessToken = useAuthStore((s) => s.accessToken)
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? ''

  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  const blobUrlRef = useRef<string | null>(null)
  const [previewSrc, setPreviewSrc] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    setError,
    clearErrors,
    watch,
    formState: { errors },
  } = useForm<BannerFormValues>({
    resolver: zodResolver(bannerSchema),
    defaultValues: { kicker: '', title: '', tagline: '', subtitle: '' },
  })

  const values = watch()

  useEffect(() => {
    if (!accessToken) return
    ;(async () => {
      setLoading(true)
      setLoadError(null)
      try {
        const banner = await landingService.getBanner()
        reset({
          kicker: banner.kicker ?? '',
          title: banner.title ?? '',
          tagline: banner.tagline ?? '',
          subtitle: banner.subtitle ?? '',
        })
        setPreviewSrc(banner.heroImageUrl ? `${apiUrl}${banner.heroImageUrl}` : null)
      } catch {
        setLoadError('No se pudo cargar la configuración del banner. Intentá de nuevo.')
      } finally {
        setLoading(false)
      }
    })()
  }, [accessToken, reset, apiUrl])

  useEffect(() => {
    return () => {
      if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current)
    }
  }, [])

  const handleImageSelected = async (file: File) => {
    try {
      const { width, height } = await getImageDimensions(file)
      if (width < MIN_WIDTH || height < MIN_HEIGHT) {
        setError('heroImage', {
          message: `La imagen es de ${width}×${height}px. Subí una de al menos ${MIN_WIDTH}×${MIN_HEIGHT}px para que se vea nítida a pantalla completa.`,
        })
        return
      }
    } catch {
      setError('heroImage', { message: 'No se pudo leer la imagen. Probá con otro archivo.' })
      return
    }

    clearErrors('heroImage')
    if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current)
    const url = URL.createObjectURL(file)
    blobUrlRef.current = url
    setPreviewSrc(url)
    setValue('heroImage', file, { shouldValidate: true })
  }

  const clearImage = () => {
    if (blobUrlRef.current) {
      URL.revokeObjectURL(blobUrlRef.current)
      blobUrlRef.current = null
    }
    setPreviewSrc(null)
    setValue('heroImage', undefined)
  }

  const onSubmit = async (formValues: BannerFormValues) => {
    setIsSaving(true)
    setSaveError(null)
    setSaved(false)
    try {
      const heroImage = formValues.heroImage instanceof File ? formValues.heroImage : undefined
      const banner = await landingService.updateBanner({
        kicker: formValues.kicker || null,
        title: formValues.title || null,
        tagline: formValues.tagline || null,
        subtitle: formValues.subtitle || null,
        ...(heroImage && { heroImage }),
      })
      if (blobUrlRef.current) {
        URL.revokeObjectURL(blobUrlRef.current)
        blobUrlRef.current = null
      }
      setPreviewSrc(banner.heroImageUrl ? `${apiUrl}${banner.heroImageUrl}` : null)
      setValue('heroImage', undefined)
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch {
      setSaveError('No se pudo guardar el banner. Intentá de nuevo.')
    } finally {
      setIsSaving(false)
    }
  }

  if (loading) {
    return (
      <div>
        <Skeleton className="h-8 w-56 mb-2" />
        <Skeleton className="h-4 w-80 mb-8" />
        <Skeleton className="h-96 w-full" />
      </div>
    )
  }

  return (
    <div>
      {/* Page header */}
      <div className="mb-8">
        <h1 className="font-display text-[28px] font-semibold text-espresso leading-tight">
          Banner principal
        </h1>
        <p className="text-sm text-espresso-mid/55 mt-1">
          Configurá el texto y la imagen de fondo del hero de tu landing pública
        </p>
      </div>

      {loadError && <p className="text-sm text-destructive mb-6">{loadError}</p>}

      <div className="grid lg:grid-cols-2 gap-8 items-start">
        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <ImageUploadField
            label="Imagen de fondo"
            previewSrc={previewSrc}
            onFileSelected={handleImageSelected}
            onClear={clearImage}
            error={errors.heroImage ? String(errors.heroImage.message) : undefined}
            helperText={`JPG, PNG o WEBP · mín. ${MIN_WIDTH}×${MIN_HEIGHT}px · máx. 5 MB`}
            previewHeightClassName="h-40"
          />

          <Input
            label="Texto pequeño (kicker)"
            placeholder="Ej. Te damos la bienvenida"
            error={errors.kicker?.message}
            {...register('kicker')}
          />

          <Input
            label="Título"
            placeholder="Por defecto usa el nombre del restaurante"
            error={errors.title?.message}
            {...register('title')}
          />

          <Input
            label="Frase (tagline)"
            placeholder="Ej. Buena comida, buena compañía."
            error={errors.tagline?.message}
            {...register('tagline')}
          />

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-foreground">Subtítulo</label>
            <textarea
              rows={2}
              placeholder="Ej. Descubrí todo lo que tenemos para vos."
              className={cn(
                'w-full rounded-md border px-3 py-2 text-sm bg-background text-foreground resize-none',
                'focus:outline-none focus:ring-2 focus:ring-terra/30 focus:border-terra/50 transition-colors',
                'placeholder:text-muted-foreground',
                errors.subtitle ? 'border-destructive' : 'border-border',
              )}
              {...register('subtitle')}
            />
            {errors.subtitle && (
              <p className="text-xs text-destructive">{errors.subtitle.message}</p>
            )}
          </div>

          {saveError && <p className="text-sm text-destructive">{saveError}</p>}

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={isSaving}
              className="flex items-center gap-2 h-9 px-5 text-sm rounded-lg bg-terra text-white hover:bg-terra/90 transition-colors font-medium disabled:opacity-50"
            >
              {isSaving ? 'Guardando…' : 'Guardar cambios'}
            </button>
            {saved && <span className="text-sm text-olive font-medium">Guardado ✓</span>}
          </div>
        </form>

        {/* Live preview */}
        <div className="lg:sticky lg:top-6">
          <p className="text-xs font-medium uppercase tracking-wide text-espresso-mid/45 mb-2">
            Vista previa
          </p>
          <div className="relative rounded-2xl overflow-hidden aspect-[4/3] flex items-center">
            <div
              className="absolute inset-0"
              style={{
                backgroundImage: previewSrc ? `url(${previewSrc})` : undefined,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat',
                background: previewSrc
                  ? undefined
                  : `radial-gradient(ellipse 80% 60% at 20% 10%, #d9613e 0%, transparent 62%),
                     radial-gradient(ellipse 70% 70% at 85% 90%, #5e1e0a 0%, transparent 58%),
                     #2a1710`,
              }}
            />
            {previewSrc && <div className="absolute inset-0 bg-espresso/45" />}
            <div className="relative z-10 px-8 py-10 max-w-[80%]">
              <p className="font-script text-cream/80 text-xl mb-1">
                {values.kicker || 'Te damos la bienvenida'}
              </p>
              <p className="font-display font-light text-cream text-2xl leading-tight mb-1">
                {values.title || 'Nombre del restaurante'}
              </p>
              <p className="font-display italic text-cream/85 text-lg leading-tight mb-3">
                {values.tagline || 'Buena comida, buena compañía.'}
              </p>
              <p className="text-cream/70 text-xs leading-relaxed">
                {values.subtitle || 'Descubrí todo lo que tenemos para vos.'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
