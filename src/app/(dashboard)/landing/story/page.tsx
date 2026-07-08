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

const storySchema = z.object({
  kicker: z.string().max(150, 'Máximo 150 caracteres').optional().or(z.literal('')),
  heading: z.string().max(200, 'Máximo 200 caracteres').optional().or(z.literal('')),
  paragraph1: z.string().max(600, 'Máximo 600 caracteres').optional().or(z.literal('')),
  paragraph2: z.string().max(600, 'Máximo 600 caracteres').optional().or(z.literal('')),
  stat1Value: z.string().max(20, 'Máximo 20 caracteres').optional().or(z.literal('')),
  stat1Label: z.string().max(60, 'Máximo 60 caracteres').optional().or(z.literal('')),
  stat2Value: z.string().max(20, 'Máximo 20 caracteres').optional().or(z.literal('')),
  stat2Label: z.string().max(60, 'Máximo 60 caracteres').optional().or(z.literal('')),
  stat3Value: z.string().max(20, 'Máximo 20 caracteres').optional().or(z.literal('')),
  stat3Label: z.string().max(60, 'Máximo 60 caracteres').optional().or(z.literal('')),
  primaryImage: imageField,
  secondaryImage: imageField,
})

type StoryFormValues = z.infer<typeof storySchema>

const EMPTY_VALUES: StoryFormValues = {
  kicker: '',
  heading: '',
  paragraph1: '',
  paragraph2: '',
  stat1Value: '',
  stat1Label: '',
  stat2Value: '',
  stat2Label: '',
  stat3Value: '',
  stat3Label: '',
}

export default function LandingStoryPage() {
  const accessToken = useAuthStore((s) => s.accessToken)
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? ''

  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  const primaryBlobRef = useRef<string | null>(null)
  const secondaryBlobRef = useRef<string | null>(null)
  const [primaryPreview, setPrimaryPreview] = useState<string | null>(null)
  const [secondaryPreview, setSecondaryPreview] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<StoryFormValues>({
    resolver: zodResolver(storySchema),
    defaultValues: EMPTY_VALUES,
  })

  const values = watch()

  useEffect(() => {
    if (!accessToken) return
    ;(async () => {
      setLoading(true)
      setLoadError(null)
      try {
        const story = await landingService.getStory()
        reset({
          kicker: story.kicker ?? '',
          heading: story.heading ?? '',
          paragraph1: story.paragraph1 ?? '',
          paragraph2: story.paragraph2 ?? '',
          stat1Value: story.stat1Value ?? '',
          stat1Label: story.stat1Label ?? '',
          stat2Value: story.stat2Value ?? '',
          stat2Label: story.stat2Label ?? '',
          stat3Value: story.stat3Value ?? '',
          stat3Label: story.stat3Label ?? '',
        })
        setPrimaryPreview(story.primaryImageUrl ? `${apiUrl}${story.primaryImageUrl}` : null)
        setSecondaryPreview(story.secondaryImageUrl ? `${apiUrl}${story.secondaryImageUrl}` : null)
      } catch {
        setLoadError('No se pudo cargar la configuración de esta sección. Intentá de nuevo.')
      } finally {
        setLoading(false)
      }
    })()
  }, [accessToken, reset, apiUrl])

  useEffect(() => {
    return () => {
      if (primaryBlobRef.current) URL.revokeObjectURL(primaryBlobRef.current)
      if (secondaryBlobRef.current) URL.revokeObjectURL(secondaryBlobRef.current)
    }
  }, [])

  const handlePrimarySelected = (file: File) => {
    if (primaryBlobRef.current) URL.revokeObjectURL(primaryBlobRef.current)
    const url = URL.createObjectURL(file)
    primaryBlobRef.current = url
    setPrimaryPreview(url)
    setValue('primaryImage', file, { shouldValidate: true })
  }

  const clearPrimary = () => {
    if (primaryBlobRef.current) {
      URL.revokeObjectURL(primaryBlobRef.current)
      primaryBlobRef.current = null
    }
    setPrimaryPreview(null)
    setValue('primaryImage', undefined)
  }

  const handleSecondarySelected = (file: File) => {
    if (secondaryBlobRef.current) URL.revokeObjectURL(secondaryBlobRef.current)
    const url = URL.createObjectURL(file)
    secondaryBlobRef.current = url
    setSecondaryPreview(url)
    setValue('secondaryImage', file, { shouldValidate: true })
  }

  const clearSecondary = () => {
    if (secondaryBlobRef.current) {
      URL.revokeObjectURL(secondaryBlobRef.current)
      secondaryBlobRef.current = null
    }
    setSecondaryPreview(null)
    setValue('secondaryImage', undefined)
  }

  const onSubmit = async (formValues: StoryFormValues) => {
    setIsSaving(true)
    setSaveError(null)
    setSaved(false)
    try {
      const primaryImage =
        formValues.primaryImage instanceof File ? formValues.primaryImage : undefined
      const secondaryImage =
        formValues.secondaryImage instanceof File ? formValues.secondaryImage : undefined
      const story = await landingService.updateStory({
        kicker: formValues.kicker || null,
        heading: formValues.heading || null,
        paragraph1: formValues.paragraph1 || null,
        paragraph2: formValues.paragraph2 || null,
        stat1Value: formValues.stat1Value || null,
        stat1Label: formValues.stat1Label || null,
        stat2Value: formValues.stat2Value || null,
        stat2Label: formValues.stat2Label || null,
        stat3Value: formValues.stat3Value || null,
        stat3Label: formValues.stat3Label || null,
        ...(primaryImage && { primaryImage }),
        ...(secondaryImage && { secondaryImage }),
      })
      if (primaryBlobRef.current) {
        URL.revokeObjectURL(primaryBlobRef.current)
        primaryBlobRef.current = null
      }
      if (secondaryBlobRef.current) {
        URL.revokeObjectURL(secondaryBlobRef.current)
        secondaryBlobRef.current = null
      }
      setPrimaryPreview(story.primaryImageUrl ? `${apiUrl}${story.primaryImageUrl}` : null)
      setSecondaryPreview(story.secondaryImageUrl ? `${apiUrl}${story.secondaryImageUrl}` : null)
      setValue('primaryImage', undefined)
      setValue('secondaryImage', undefined)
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
          Nuestra historia
        </h1>
        <p className="text-sm text-espresso-mid/55 mt-1">
          Configurá la sección &ldquo;nuestra historia&rdquo; que aparece antes del menú en tu
          landing pública
        </p>
      </div>

      {loadError && <p className="text-sm text-destructive mb-6">{loadError}</p>}

      <div className="grid lg:grid-cols-2 gap-8 items-start">
        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <Input
            label="Texto pequeño (kicker)"
            placeholder="Ej. Nuestra historia"
            error={errors.kicker?.message}
            {...register('kicker')}
          />

          <Input
            label="Título"
            placeholder="Ej. Más que un restaurante, tu casa lejos de casa."
            error={errors.heading?.message}
            {...register('heading')}
          />

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-foreground">Primer párrafo</label>
            <textarea
              rows={3}
              placeholder="Contá cómo nació tu restaurante..."
              className={cn(
                'w-full rounded-md border px-3 py-2 text-sm bg-background text-foreground resize-none',
                'focus:outline-none focus:ring-2 focus:ring-terra/30 focus:border-terra/50 transition-colors',
                'placeholder:text-muted-foreground',
                errors.paragraph1 ? 'border-destructive' : 'border-border',
              )}
              {...register('paragraph1')}
            />
            {errors.paragraph1 && (
              <p className="text-xs text-destructive">{errors.paragraph1.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-foreground">Segundo párrafo</label>
            <textarea
              rows={3}
              placeholder="Sumá detalles sobre tus platos, ingredientes o filosofía..."
              className={cn(
                'w-full rounded-md border px-3 py-2 text-sm bg-background text-foreground resize-none',
                'focus:outline-none focus:ring-2 focus:ring-terra/30 focus:border-terra/50 transition-colors',
                'placeholder:text-muted-foreground',
                errors.paragraph2 ? 'border-destructive' : 'border-border',
              )}
              {...register('paragraph2')}
            />
            {errors.paragraph2 && (
              <p className="text-xs text-destructive">{errors.paragraph2.message}</p>
            )}
          </div>

          <div>
            <p className="text-sm font-medium text-foreground mb-2">
              Estadísticas (opcional, hasta 3)
            </p>
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-2">
                <Input
                  placeholder="12+"
                  error={errors.stat1Value?.message}
                  {...register('stat1Value')}
                />
                <Input
                  placeholder="Años de tradición"
                  error={errors.stat1Label?.message}
                  {...register('stat1Label')}
                />
              </div>
              <div className="space-y-2">
                <Input
                  placeholder="48"
                  error={errors.stat2Value?.message}
                  {...register('stat2Value')}
                />
                <Input
                  placeholder="Recetas de la nonna"
                  error={errors.stat2Label?.message}
                  {...register('stat2Label')}
                />
              </div>
              <div className="space-y-2">
                <Input
                  placeholder="100%"
                  error={errors.stat3Value?.message}
                  {...register('stat3Value')}
                />
                <Input
                  placeholder="Pasta fresca"
                  error={errors.stat3Label?.message}
                  {...register('stat3Label')}
                />
              </div>
            </div>
          </div>

          <ImageUploadField
            label="Foto principal"
            previewSrc={primaryPreview}
            onFileSelected={handlePrimarySelected}
            onClear={clearPrimary}
            error={errors.primaryImage ? String(errors.primaryImage.message) : undefined}
            helperText="JPG, PNG o WEBP · máx. 5 MB"
            previewHeightClassName="h-40"
          />

          <ImageUploadField
            label="Foto secundaria"
            previewSrc={secondaryPreview}
            onFileSelected={handleSecondarySelected}
            onClear={clearSecondary}
            error={errors.secondaryImage ? String(errors.secondaryImage.message) : undefined}
            helperText="JPG, PNG o WEBP · máx. 5 MB"
            previewHeightClassName="h-40"
          />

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
            <div className="grid grid-cols-2 gap-6 items-start">
              <div>
                <p className="font-script text-terra text-base mb-1">
                  {values.kicker || 'Nuestra historia'}
                </p>
                <p className="font-display text-espresso text-lg leading-snug mb-2">
                  {values.heading || 'Más que un restaurante, tu casa lejos de casa.'}
                </p>
                <p className="text-espresso-mid/70 text-[11px] leading-relaxed mb-1.5">
                  {values.paragraph1 || 'Contá cómo nació tu restaurante...'}
                </p>
                <p className="text-espresso-mid/70 text-[11px] leading-relaxed mb-3">
                  {values.paragraph2 ||
                    'Sumá detalles sobre tus platos, ingredientes o filosofía...'}
                </p>
                {(values.stat1Value || values.stat2Value || values.stat3Value) && (
                  <div className="flex gap-4 pt-2 border-t border-border">
                    {values.stat1Value && (
                      <div>
                        <p className="font-display text-terra text-sm">{values.stat1Value}</p>
                        <p className="text-espresso-mid/50 text-[9px] uppercase tracking-wide">
                          {values.stat1Label}
                        </p>
                      </div>
                    )}
                    {values.stat2Value && (
                      <div>
                        <p className="font-display text-terra text-sm">{values.stat2Value}</p>
                        <p className="text-espresso-mid/50 text-[9px] uppercase tracking-wide">
                          {values.stat2Label}
                        </p>
                      </div>
                    )}
                    {values.stat3Value && (
                      <div>
                        <p className="font-display text-terra text-sm">{values.stat3Value}</p>
                        <p className="text-espresso-mid/50 text-[9px] uppercase tracking-wide">
                          {values.stat3Label}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="relative h-40">
                {primaryPreview && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={primaryPreview}
                    alt="Foto principal"
                    className="absolute top-0 right-0 w-[75%] h-[80%] object-cover rounded-lg"
                  />
                )}
                {secondaryPreview && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={secondaryPreview}
                    alt="Foto secundaria"
                    className="absolute bottom-0 left-0 w-[60%] h-[65%] object-cover rounded-lg border-4 border-warm-white shadow-lg"
                  />
                )}
                {!primaryPreview && !secondaryPreview && (
                  <div className="w-full h-full rounded-lg bg-terra/[0.06] flex items-center justify-center text-espresso-mid/30 text-xs">
                    Sin fotos
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
