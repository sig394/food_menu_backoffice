import { LoginBrandPanel } from '@/components/auth/LoginBrandPanel'
import { LoginForm } from '@/components/auth/LoginForm'

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <LoginBrandPanel />
      <LoginForm />
    </div>
  )
}
