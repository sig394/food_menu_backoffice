export type BranchRole = 'ADMIN' | 'WAITER' | 'MANAGER' | 'STAFF'

export interface AuthUser {
  id: string
  name: string
  email: string
}

export interface Restaurant {
  id: string
  name: string
}

// Employee branch — includes role and restaurantId
export interface Branch {
  id: string
  name: string
  restaurantId: string
  role: BranchRole
}

// Owner branch — no role, no restaurantId
export interface OwnerBranch {
  id: string
  name: string
}

export interface OwnerLoginData {
  accessToken: string
  refreshToken: string
  user: AuthUser
  scope: 'restaurant'
  restaurant: Restaurant
  branches: OwnerBranch[]
}

export interface EmployeeLoginData {
  token: string
  scope: 'branch'
  branches: Branch[]
}

export type LoginData = OwnerLoginData | EmployeeLoginData

export interface SelectBranchData {
  accessToken: string
  user: AuthUser
  role: BranchRole
}
