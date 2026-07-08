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

const imageField = z
  .any()
  .refine(
    (f) => !f || ['image/jpeg', 'image/png', 'image/webp'].includes(f?.type),
    'Solo JPG, PNG o WEBP',
  )
  .refine((f) => !f || f?.size <= 5 * 1024 * 1024, 'Máximo 5 MB')
  .optional()

const spaceSchema = z.object({
  kicker: z.string().max(150, 'Máximo 150 caracteres').optional().or(z.literal('')),
  heading: z.string().max(200, 'Máximo 200 caracteres').optional().or(z.literal('')),
  paragraph: z.string().max(600, 'Máximo 600 caracteres').optional().or(z.literal('')),
  image1: imageField,
  image2: imageField,
  image3: imageField,
  image4: imageField,
})

type SpaceFormValues = z.infer<typeof spaceSchema>

const IMAGE_SLOTS = ['image1', 'image2', 'image3', 'image4'] as const
type ImageSlot = (typeof IMAGE_SLOTS)[number]

const SLOT_LABELS: Record<ImageSlot, string> = {
  image1: 'Foto 1 (grande, izquierda)',
  image2: 'Foto 2 (ancha, arriba a la derecha)',
  image3: 'Foto 3 (chica, abajo a la derecha)',
  image4: 'Foto 4 (chica, abajo a la derecha)',
}

export default function LandingSpacePage() {
  const accessToken = useAuthStore((s) => s.accessToken)
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? ''

  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  const blobRefs = useRef<Record<ImageSlot, string | null>>({
    image1: null,
    image2: null,
    image3: null,
    image4: null,
  })
  const [previews, setPreviews] = useState<Record<ImageSlot, string | null>>({
    image1: null,
    image2: null,
    image3: null,
    image4: null,
  })

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<SpaceFormValues>({
    resolver: zodResolver(spaceSchema),
    defaultValues: { kicker: '', heading: '', paragraph: '' },
  })

  const values = watch()

  useEffect(() => {
    if (!accessToken) return
    ;(async () => {
      setLoading(true)
      setLoadError(null)
      try {
        const space = await landingService.getSpace()
        reset({
          kicker: space.kicker ?? '',
          heading: space.heading ?? '',
          paragraph: space.paragraph ?? '',
        })
        setPreviews({
          image1: space.image1Url ? `${apiUrl}${space.image1Url}` : null,
          image2: space.image2Url ? `${apiUrl}${space.image2Url}` : null,
          image3: space.image3Url ? `${apiUrl}${space.image3Url}` : null,
          image4: space.image4Url ? `${apiUrl}${space.image4Url}` : null,
        })
      } catch {
        setLoadError('No se pudo cargar la configuración de esta sección. Intentá de nuevo.')
      } finally {
        setLoading(false)
      }
    })()
  }, [accessToken, reset, apiUrl])

  useEffect(() => {
    const refs = blobRefs.current
    return () => {
      for (const slot of IMAGE_SLOTS) {
        if (refs[slot]) URL.revokeObjectURL(refs[slot]!)
      }
    }
  }, [])

  const handleImageSelected = (slot: ImageSlot) => (file: File) => {
    if (blobRefs.current[slot]) URL.revokeObjectURL(blobRefs.current[slot]!)
    const url = URL.createObjectURL(file)
    blobRefs.current[slot] = url
    setPreviews((prev) => ({ ...prev, [slot]: url }))
    setValue(slot, file, { shouldValidate: true })
  }

  const clearImage = (slot: ImageSlot) => () => {
    if (blobRefs.current[slot]) {
      URL.revokeObjectURL(blobRefs.current[slot]!)
      blobRefs.current[slot] = null
    }
    setPreviews((prev) => ({ ...prev, [slot]: null }))
    setValue(slot, undefined)
  }

  const onSubmit = async (formValues: SpaceFormValues) => {
    setIsSaving(true)
    setSaveError(null)
    setSaved(false)
    try {
      const files = Object.fromEntries(
        IMAGE_SLOTS.filter((slot) => formValues[slot] instanceof File).map((slot) => [
          slot,
          formValues[slot] as File,
        ]),
      )
      const space = await landingService.updateSpace({
        kicker: formValues.kicker || null,
        heading: formValues.heading || null,
        paragraph: formValues.paragraph || null,
        ...files,
      })
      for (const slot of IMAGE_SLOTS) {
        if (blobRefs.current[slot]) {
          URL.revokeObjectURL(blobRefs.current[slot]!)
          blobRefs.current[slot] = null
        }
        setValue(slot, undefined)
      }
      setPreviews({
        image1: space.image1Url ? `${apiUrl}${space.image1Url}` : null,
        image2: space.image2Url ? `${apiUrl}${space.image2Url}` : null,
        image3: space.image3Url ? `${apiUrl}${space.image3Url}` : null,
        image4: space.image4Url ? `${apiUrl}${space.image4Url}` : null,
      })
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch {
      setSaveError('No se pudo guardar. Intentá de nuevo.')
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
          Nuestro espacio
        </h1>
        <p className="text-sm text-espresso-mid/55 mt-1">
          Configurá los textos y la galería de fotos del local que aparece después del menú en tu
          landing pública. Si no subís fotos, se muestran imágenes de tus platos.
        </p>
      </div>

      {loadError && <p className="text-sm text-destructive mb-6">{loadError}</p>}

      <div className="grid lg:grid-cols-2 gap-8 items-start">
        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <Input
            label="Texto pequeño (kicker)"
            placeholder="Ej. Nuestro espacio"
            error={errors.kicker?.message}
            {...register('kicker')}
          />

          <Input
            label="Título"
            placeholder="Ej. Un lugar pensado para vos"
            error={errors.heading?.message}
            {...register('heading')}
          />

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-foreground">Descripción</label>
            <textarea
              rows={3}
              placeholder="Ej. Ambiente cuidado, buena atención y la mejor compañía..."
              className={cn(
                'w-full rounded-md border px-3 py-2 text-sm bg-background text-foreground resize-none',
                'focus:outline-none focus:ring-2 focus:ring-terra/30 focus:border-terra/50 transition-colors',
                'placeholder:text-muted-foreground',
                errors.paragraph ? 'border-destructive' : 'border-border',
              )}
              {...register('paragraph')}
            />
            {errors.paragraph && (
              <p className="text-xs text-destructive">{errors.paragraph.message}</p>
            )}
          </div>

          {IMAGE_SLOTS.map((slot) => (
            <ImageUploadField
              key={slot}
              label={SLOT_LABELS[slot]}
              previewSrc={previews[slot]}
              onFileSelected={handleImageSelected(slot)}
              onClear={clearImage(slot)}
              error={errors[slot] ? String(errors[slot]?.message) : undefined}
              helperText="JPG, PNG o WEBP · máx. 5 MB"
              previewHeightClassName="h-32"
            />
          ))}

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
          <div className="rounded-2xl border border-border bg-warm-white p-6">
            <div className="grid grid-cols-2 gap-4 items-start mb-4">
              <div>
                <p className="font-script text-terra text-base mb-1">
                  {values.kicker || 'Nuestro espacio'}
                </p>
                <p className="font-display text-espresso text-lg leading-snug">
                  {values.heading || 'Un lugar pensado para vos'}
                </p>
              </div>
              <p className="text-espresso-mid/70 text-[11px] leading-relaxed">
                {values.paragraph ||
                  'Ambiente cuidado, buena atención y la mejor compañía. Un espacio pensado para que cada visita se sienta especial.'}
              </p>
            </div>

            {Object.values(previews).some(Boolean) ? (
              <div className="grid grid-cols-2 gap-2" style={{ gridTemplateRows: '72px 72px' }}>
                <PreviewCell src={previews.image1} className="row-span-2" />
                <PreviewCell src={previews.image2} />
                <div className="grid grid-cols-2 gap-2">
                  <PreviewCell src={previews.image3} />
                  <PreviewCell src={previews.image4} />
                </div>
              </div>
            ) : (
              <div className="h-32 rounded-lg bg-terra/[0.06] flex items-center justify-center text-espresso-mid/30 text-xs">
                Sin fotos — se usarán imágenes de tus platos
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function PreviewCell({ src, className }: { src: string | null; className?: string }) {
  if (!src) {
    return <div className={cn('w-full h-full rounded-lg bg-terra/[0.06]', className)} />
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" className={cn('w-full h-full object-cover rounded-lg', className)} />
  )
}
