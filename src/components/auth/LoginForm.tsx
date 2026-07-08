'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useRouter } from 'next/navigation'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/form'
import { useAuthStore } from '@/store'
import { loginAction } from '@/features/auth/auth.actions'

const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(1, 'Contraseña requerida'),
  remember: z.boolean().optional(),
})

type LoginFormValues = z.infer<typeof loginSchema>

function FieldLabel({ htmlFor, children }: { htmlFor: string; children: React.ReactNode }) {
  return (
    <label
      htmlFor={htmlFor}
      className="block text-[10.5px] font-semibold tracking-[0.12em] uppercase text-foreground/50 mb-1.5"
    >
      {children}
    </label>
  )
}

export function LoginForm() {
  const router = useRouter()
  const setPendingAuth = useAuthStore((s) => s.setPendingAuth)
  const setOwnerSession = useAuthStore((s) => s.setOwnerSession)
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { remember: false },
  })

  const onSubmit = async (data: LoginFormValues) => {
    setFormError(null)

    const result = await loginAction({ email: data.email, password: data.password })

    if (!result.ok) {
      setFormError(result.error)
      return
    }

    if (result.isOwner) {
      setOwnerSession(result.user, result.restaurant, result.accessToken)
      router.push('/home')
      return
    }

    setPendingAuth({ preAuthToken: result.preAuthToken, branches: result.branches })
    router.push('/select-branch')
  }

  return (
    <div className="w-full md:basis-[45%] flex items-center justify-center bg-warm-white px-6 py-10 md:px-[72px]">
      <div className="w-full max-w-[370px]">
        <div className="flex items-center gap-2.5 mb-6">
          <div className="w-6 h-0.5 bg-terra rounded-full" />
          <span className="text-[10px] font-semibold tracking-[0.24em] uppercase text-terra">
            Acceso seguro
          </span>
        </div>

        <h1 className="font-display text-[52px] font-normal text-foreground leading-none mb-2">
          Bienvenido
        </h1>
        <p className="text-sm font-light text-foreground/60 tracking-[0.01em] mb-8">
          Ingresá a tu cuenta
        </p>
        <div className="w-9 h-px bg-border mb-8" />

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
          <div>
            <FieldLabel htmlFor="email">Correo electrónico</FieldLabel>
            <Input
              id="email"
              type="email"
              placeholder="chef@foodmenu.com"
              error={errors.email?.message}
              className="h-[50px]"
              {...register('email')}
            />
          </div>

          <div>
            <FieldLabel htmlFor="password">Contraseña</FieldLabel>
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              showPasswordToggle
              error={errors.password?.message}
              className="h-[50px]"
              {...register('password')}
            />
          </div>

          <Checkbox label="Recordarme" className="accent-primary" {...register('remember')} />

          {formError && (
            <p className="text-sm text-destructive bg-destructive/[0.08] border border-destructive/20 rounded-md px-3 py-2">
              {formError}
            </p>
          )}

          <div className="space-y-4 pt-1">
            <Button type="submit" size="lg" fullWidth isLoading={isSubmitting}>
              Iniciar sesión
            </Button>
            <a
              href="#"
              onClick={(e) => e.preventDefault()}
              className="block text-center text-[13px] text-foreground/50 hover:text-terra transition-colors"
            >
              ¿Olvidaste tu contraseña?
            </a>
          </div>
        </form>
      </div>
    </div>
  )
}
