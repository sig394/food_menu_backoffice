import { LoginBrandPanel } from '@/components/auth/LoginBrandPanel'
import { SelectBranchForm } from '@/components/auth/SelectBranchForm'

export default function SelectBranchPage() {
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <LoginBrandPanel />
      <SelectBranchForm />
    </div>
  )
}
