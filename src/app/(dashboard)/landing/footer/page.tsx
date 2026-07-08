'use client'

import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Instagram, Facebook, Mail, MessageCircle } from 'lucide-react'
import { useAuthStore } from '@/store'
import { landingService } from '@/features/landing/landing.service'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton/Skeleton'

const footerSchema = z.object({
  kicker: z.string().max(150, 'Máximo 150 caracteres').optional().or(z.literal('')),
  heading: z.string().max(200, 'Máximo 200 caracteres').optional().or(z.literal('')),
  email: z.string().email('Email inválido').max(150).optional().or(z.literal('')),
  instagramUrl: z.string().url('URL inválida').max(500).optional().or(z.literal('')),
  facebookUrl: z.string().url('URL inválida').max(500).optional().or(z.literal('')),
})

type FooterFormValues = z.infer<typeof footerSchema>

const EMPTY_VALUES: FooterFormValues = {
  kicker: '',
  heading: '',
  email: '',
  instagramUrl: '',
  facebookUrl: '',
}

export default function LandingFooterPage() {
  const accessToken = useAuthStore((s) => s.accessToken)

  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<FooterFormValues>({
    resolver: zodResolver(footerSchema),
    defaultValues: EMPTY_VALUES,
  })

  const values = watch()

  useEffect(() => {
    if (!accessToken) return
    ;(async () => {
      setLoading(true)
      setLoadError(null)
      try {
        const footer = await landingService.getFooter()
        reset({
          kicker: footer.kicker ?? '',
          heading: footer.heading ?? '',
          email: footer.email ?? '',
          instagramUrl: footer.instagramUrl ?? '',
          facebookUrl: footer.facebookUrl ?? '',
        })
      } catch {
        setLoadError('No se pudo cargar la configuración del footer. Intentá de nuevo.')
      } finally {
        setLoading(false)
      }
    })()
  }, [accessToken, reset])

  const onSubmit = async (formValues: FooterFormValues) => {
    setIsSaving(true)
    setSaveError(null)
    setSaved(false)
    try {
      await landingService.updateFooter({
        kicker: formValues.kicker || null,
        heading: formValues.heading || null,
        email: formValues.email || null,
        instagramUrl: formValues.instagramUrl || null,
        facebookUrl: formValues.facebookUrl || null,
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
          Footer
        </h1>
        <p className="text-sm text-espresso-mid/55 mt-1">
          Configurá los textos y redes sociales de la sección de contacto, al final de tu landing
          pública
        </p>
      </div>

      {loadError && <p className="text-sm text-destructive mb-6">{loadError}</p>}

      <div className="grid lg:grid-cols-2 gap-8 items-start">
        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <Input
            label="Texto pequeño (kicker)"
            placeholder="Ej. Vení a conocernos"
            error={errors.kicker?.message}
            {...register('kicker')}
          />

          <Input
            label="Título"
            placeholder="Ej. Te estamos esperando"
            error={errors.heading?.message}
            {...register('heading')}
          />

          <Input
            label="Email"
            type="email"
            placeholder="Ej. hola@turestaurante.com"
            error={errors.email?.message}
            {...register('email')}
          />

          <Input
            label="Instagram"
            placeholder="https://instagram.com/turestaurante"
            error={errors.instagramUrl?.message}
            {...register('instagramUrl')}
          />

          <Input
            label="Facebook"
            placeholder="https://facebook.com/turestaurante"
            error={errors.facebookUrl?.message}
            {...register('facebookUrl')}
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
          <div className="rounded-2xl bg-espresso p-8 text-center">
            <p className="font-script text-cream/70 text-lg mb-1">
              {values.kicker || 'Vení a conocernos'}
            </p>
            <p className="font-display text-cream text-xl mb-4">
              {values.heading || 'Te estamos esperando'}
            </p>
            <div className="flex justify-center gap-2">
              {values.email && (
                <span className="inline-flex items-center justify-center w-9 h-9 border border-cream/25 rounded-sm text-cream/70">
                  <Mail className="w-4 h-4" strokeWidth={1.75} />
                </span>
              )}
              <span className="inline-flex items-center justify-center w-9 h-9 border border-cream/25 rounded-sm text-cream/70">
                <MessageCircle className="w-4 h-4" strokeWidth={1.75} />
              </span>
              {values.instagramUrl && (
                <span className="inline-flex items-center justify-center w-9 h-9 border border-cream/25 rounded-sm text-cream/70">
                  <Instagram className="w-4 h-4" strokeWidth={1.75} />
                </span>
              )}
              {values.facebookUrl && (
                <span className="inline-flex items-center justify-center w-9 h-9 border border-cream/25 rounded-sm text-cream/70">
                  <Facebook className="w-4 h-4" strokeWidth={1.75} />
                </span>
              )}
            </div>
            <p className="text-cream/30 text-[10px] mt-4">
              WhatsApp y el teléfono ya se completan desde Sucursales
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
