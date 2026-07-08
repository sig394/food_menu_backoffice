'use client'

import { useRef } from 'react'
import { cn } from '@/lib/utils'

interface ImageUploadFieldProps {
  label: string
  previewSrc: string | null
  onFileSelected: (file: File) => void
  onClear: () => void
  error?: string
  helperText?: string
  accept?: string
  previewHeightClassName?: string
}

export function ImageUploadField({
  label,
  previewSrc,
  onFileSelected,
  onClear,
  error,
  helperText,
  accept = 'image/jpeg,image/png,image/webp',
  previewHeightClassName = 'h-40',
}: ImageUploadFieldProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    // Always reset — we don't rely on the native input's value to track
    // selection, so this lets picking the same (possibly rejected) file twice
    // still fire a change event.
    e.target.value = ''
    if (file) onFileSelected(file)
  }

  return (
    <div className="space-y-1.5">
      <label className="block text-sm font-medium text-foreground">{label}</label>
      <div
        className={cn(
          'relative rounded-xl overflow-hidden',
          !previewSrc &&
            'border-2 border-dashed border-border hover:border-terra/50 hover:bg-terra/[0.01] cursor-pointer transition-colors',
        )}
        onClick={() => !previewSrc && fileInputRef.current?.click()}
      >
        {previewSrc ? (
          <div className="relative group">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewSrc}
              alt="Preview"
              className={cn('w-full object-cover', previewHeightClassName)}
            />
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
            <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  fileInputRef.current?.click()
                }}
                className="p-1.5 rounded-lg bg-black/55 text-white hover:bg-black/75 transition-colors"
              >
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                </svg>
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  onClear()
                }}
                className="p-1.5 rounded-lg bg-black/55 text-white hover:bg-black/75 transition-colors"
              >
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
          </div>
        ) : (
          <div className="py-7 flex flex-col items-center gap-2 text-espresso-mid/40">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
            <div className="text-center">
              <p className="text-xs font-medium text-espresso-mid/60">Hacé clic para subir</p>
              {helperText && (
                <p className="text-[11px] text-espresso-mid/35 mt-0.5">{helperText}</p>
              )}
            </div>
          </div>
        )}
      </div>
      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={handleChange}
      />
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  )
}
