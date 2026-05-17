'use client';

import { useState } from 'react';
import { useForm, type UseFormProps, type FieldValues } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { ZodSchema } from 'zod';

interface UseFormWithSchemaOptions<T extends FieldValues>
  extends Omit<UseFormProps<T>, 'resolver'> {
  schema: ZodSchema<T>;
}

/**
 * useForm hook with Zod schema integration
 * Provides better type safety and validation
 */
export function useFormWithSchema<T extends FieldValues>(
  options: UseFormWithSchemaOptions<T>,
) {
  const { schema, ...formOptions } = options;

  return useForm<T>({
    ...formOptions,
    resolver: zodResolver(schema),
  });
}

/**
 * Hook to manage async form operations with loading/error states
 */
export function useAsyncForm<T extends FieldValues>() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const execute = async (fn: () => Promise<void>) => {
    setIsLoading(true);
    setError(null);
    try {
      await fn();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  return { isLoading, error, execute };
}