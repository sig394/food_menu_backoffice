'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuthStore } from '@/store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FormField } from '@/components/ui/form';
import { Mail, Lock } from 'lucide-react';

const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(1, 'Contraseña requerida'),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const login = useAuthStore((state) => state.login);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginForm) => {
    // TODO: Replace with actual API call
    console.log('Login:', data);

    // Mock login - replace with real implementation
    login(
      {
        id: '1',
        email: data.email,
        name: 'Usuario Demo',
        role: 'admin',
      },
      'mock-token',
    );

    // Redirect handled by auth guard
  };

  return (
    <div className="w-full max-w-sm">
      <div className="bg-card rounded-lg border shadow-sm p-6">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-foreground">Food Menu</h1>
          <p className="text-sm text-muted-foreground mt-1">Backoffice</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormField label="Email" error={errors.email?.message}>
            <Input
              type="email"
              placeholder="email@ejemplo.com"
              prefixIcon={<Mail className="h-4 w-4" />}
              {...register('email')}
            />
          </FormField>

          <FormField label="Contraseña" error={errors.password?.message}>
            <Input
              type="password"
              placeholder="••••••••"
              prefixIcon={<Lock className="h-4 w-4" />}
              showPasswordToggle
              {...register('password')}
            />
          </FormField>

          <Button type="submit" fullWidth isLoading={isSubmitting}>
            Iniciar Sesión
          </Button>
        </form>
      </div>
    </div>
  );
}