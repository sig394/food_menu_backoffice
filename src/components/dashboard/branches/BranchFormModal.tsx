'use client'

import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Modal } from '@/components/ui/modal/Modal'
import { Input } from '@/components/ui/input/Input'
import { cn } from '@/lib/utils'
import type { Branch, CreateBranchDto, UpdateBranchDto } from '@/features/branches/types'

const schema = z.object({
  name: z.string().min(1, 'El nombre es requerido').max(100, 'Máximo 100 caracteres'),
  address: z.string().max(255, 'Máximo 255 caracteres'),
  phone: z.string().max(30, 'Máximo 30 caracteres'),
  latitude: z
    .string()
    .refine(
      (v) => !v || (!Number.isNaN(Number(v)) && Number(v) >= -90 && Number(v) <= 90),
      'Latitud inválida (-90 a 90)',
    ),
  longitude: z
    .string()
    .refine(
      (v) => !v || (!Number.isNaN(Number(v)) && Number(v) >= -180 && Number(v) <= 180),
      'Longitud inválida (-180 a 180)',
    ),
  isActive: z.boolean(),
})

type FormValues = z.infer<typeof schema>

interface BranchFormModalProps {
  isOpen: boolean
  onClose: () => void
  branch?: Branch | null
  onSave: (dto: CreateBranchDto | UpdateBranchDto) => Promise<void>
  isSaving?: boolean
}

export function BranchFormModal({
  isOpen,
  onClose,
  branch,
  onSave,
  isSaving,
}: BranchFormModalProps) {
  const isEdit = !!branch

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      address: '',
      phone: '',
      latitude: '',
      longitude: '',
      isActive: true,
    },
  })

  useEffect(() => {
    if (isOpen) {
      reset({
        name: branch?.name ?? '',
        address: branch?.address ?? '',
        phone: branch?.phone ?? '',
        latitude: branch?.latitude != null ? String(branch.latitude) : '',
        longitude: branch?.longitude != null ? String(branch.longitude) : '',
        isActive: branch?.isActive ?? true,
      })
    }
  }, [isOpen, branch, reset])

  const isActive = watch('isActive')

  const onSubmit = async (values: FormValues) => {
    const base = {
      name: values.name,
      address: values.address.trim() || undefined,
      phone: values.phone.trim() || undefined,
    }
    const dto: CreateBranchDto | UpdateBranchDto = isEdit
      ? {
          ...base,
          latitude: values.latitude ? Number(values.latitude) : null,
          longitude: values.longitude ? Number(values.longitude) : null,
          isActive: values.isActive,
        }
      : {
          ...base,
          ...(values.latitude && { latitude: Number(values.latitude) }),
          ...(values.longitude && { longitude: Number(values.longitude) }),
        }
    await onSave(dto)
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? 'Editar sucursal' : 'Nueva sucursal'}
      size="sm"
      closeOnOverlayClick={!isSaving}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <Input
          label="Nombre"
          placeholder="Ej. Sucursal Centro"
          required
          error={errors.name?.message}
          {...register('name')}
        />

        <Input
          label="Dirección"
          placeholder="Ej. Av. Libertador 1234"
          error={errors.address?.message}
          {...register('address')}
        />

        <Input
          label="Teléfono"
          type="tel"
          placeholder="Ej. +54 11 1234-5678"
          error={errors.phone?.message}
          {...register('phone')}
        />

        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Latitud"
            placeholder="Ej. 40.4167754"
            error={errors.latitude?.message}
            {...register('latitude')}
          />
          <Input
            label="Longitud"
            placeholder="Ej. -3.7037902"
            error={errors.longitude?.message}
            {...register('longitude')}
          />
        </div>
        <p className="text-xs text-muted-foreground -mt-2">
          Opcional — mejora la precisión del mapa en tu landing pública
        </p>

        {isEdit && (
          <div className="flex items-center justify-between py-1">
            <div>
              <p className="text-sm font-medium text-foreground">Estado</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {isActive ? 'La sucursal está activa' : 'La sucursal está inactiva'}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={isActive}
              onClick={() => setValue('isActive', !isActive)}
              className={cn(
                'relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent',
                'transition-colors duration-200 focus-visible:outline-none',
                isActive ? 'bg-terra' : 'bg-espresso-mid/20',
              )}
            >
              <span
                className={cn(
                  'pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow-sm',
                  'transform transition-transform duration-200',
                  isActive ? 'translate-x-4' : 'translate-x-0',
                )}
              />
            </button>
          </div>
        )}

        <div className="flex justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="h-9 px-4 text-sm rounded-md border border-border text-espresso-mid/70 hover:bg-espresso-mid/[0.06] transition-colors disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isSaving}
            className="h-9 px-4 text-sm rounded-md bg-terra text-white hover:bg-terra/90 transition-colors disabled:opacity-50 flex items-center gap-2"
          >
            {isSaving && <SpinnerIcon />}
            {isEdit ? 'Guardar cambios' : 'Crear sucursal'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

function SpinnerIcon() {
  return (
    <svg
      className="animate-spin"
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>
  )
}
