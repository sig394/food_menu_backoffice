# AGENT.md — QR Menu · Backoffice (apps/backoffice)

## Overview
React SPA for restaurant staff and owners. Manages menu content, product availability,
promotions, tables/QR codes, and real-time order tracking.
No SEO requirements — optimized for dashboard UX and operational speed.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 18 + Vite |
| Language | TypeScript (strict) |
| Routing | React Router v6 |
| State (server) | TanStack Query v5 |
| State (client) | Zustand |
| Forms | React Hook Form + Zod |
| Styling | Tailwind CSS v3 |
| UI Components | shadcn/ui |
| Icons | Lucide React |
| Tables | TanStack Table v8 |
| Drag & Drop | @dnd-kit/core |
| Real-time | native WebSocket + Zustand |
| HTTP Client | Axios (instance with interceptors) |
| QR Generation | qrcode.react |
| Notifications | Sonner (toast) |
| Testing | Vitest + React Testing Library |

---

## Project Structure

```
apps/backoffice/
├── src/
│   ├── main.tsx
│   ├── App.tsx                     # Router setup, providers
│   ├── api/
│   │   ├── client.ts               # Axios instance, interceptors, token refresh
│   │   └── endpoints/              # One file per resource
│   │       ├── products.api.ts
│   │       ├── categories.api.ts
│   │       ├── orders.api.ts
│   │       └── ...
│   ├── components/
│   │   ├── ui/                     # shadcn/ui primitives (auto-generated, don't edit)
│   │   ├── layout/
│   │   │   ├── AppShell.tsx        # Sidebar + topbar wrapper
│   │   │   ├── Sidebar.tsx
│   │   │   └── Header.tsx
│   │   └── shared/                 # Reusable app-level components
│   │       ├── DataTable.tsx       # TanStack Table wrapper
│   │       ├── ImageUpload.tsx
│   │       ├── ConfirmDialog.tsx
│   │       ├── StatusBadge.tsx
│   │       └── EmptyState.tsx
│   ├── features/                   # Vertical feature slices
│   │   ├── auth/
│   │   │   ├── LoginPage.tsx
│   │   │   ├── useAuth.ts
│   │   │   └── authStore.ts
│   │   ├── menu/
│   │   │   ├── CategoriesPage.tsx
│   │   │   ├── ProductsPage.tsx
│   │   │   ├── ProductForm.tsx
│   │   │   ├── ProductAvailabilityToggle.tsx
│   │   │   └── hooks/
│   │   │       ├── useProducts.ts
│   │   │       └── useCategories.ts
│   │   ├── promotions/
│   │   ├── tables/
│   │   │   ├── TablesPage.tsx
│   │   │   └── QRDownload.tsx
│   │   ├── orders/
│   │   │   ├── OrdersPage.tsx      # Kanban board
│   │   │   ├── OrderCard.tsx
│   │   │   ├── OrderDetail.tsx
│   │   │   └── useOrdersWS.ts      # WebSocket hook
│   │   └── settings/
│   ├── hooks/
│   │   ├── useDebounce.ts
│   │   └── useLocalStorage.ts
│   ├── lib/
│   │   ├── queryClient.ts          # TanStack Query config
│   │   ├── utils.ts                # cn() and other helpers
│   │   └── constants.ts
│   ├── stores/
│   │   └── wsStore.ts              # WebSocket connection state (Zustand)
│   └── types/
│       └── index.ts                # Re-exports from @qrmenu/types
├── index.html
├── vite.config.ts
├── tailwind.config.ts
├── tsconfig.json
└── .env.example
```

---

## Routing Structure

```
/login                          Public
/                               Redirect → /orders (authenticated)

/orders                         Real-time order kanban
/orders/:orderId                Order detail modal (parallel route)

/menu                           Redirect → /menu/categories
/menu/categories                Category list + CRUD
/menu/products                  Product list + CRUD
/menu/products/new              Product creation form
/menu/products/:id/edit         Product edit form

/promotions                     Active/scheduled promotions
/promotions/new

/tables                         Table list + QR management

/settings                       Restaurant / branch config
/settings/team                  User management (OWNER only)
```

### Route protection
```tsx
// Wrap all authenticated routes with <AuthGuard> 
// Wrap owner-only sections with <RoleGuard roles={['OWNER']} />
```

---

## Data Fetching (TanStack Query)

### Query key conventions
Use array-based keys following this pattern:
```ts
['products']                          // list
['products', { categoryId, search }]  // filtered list
['products', productId]               // single item
['orders', { branchId, status }]      // filtered orders
```

### Hook structure — one hook per resource
```ts
// features/menu/hooks/useProducts.ts

export function useProducts(filters: ProductFilters) {
  return useQuery({
    queryKey: ['products', filters],
    queryFn: () => productsApi.list(filters),
    staleTime: 30_000, // 30s — menu data doesn't change that fast
  })
}

export function useCreateProduct() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: productsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] })
      toast.success('Producto creado')
    },
    onError: (error) => {
      toast.error(getErrorMessage(error))
    }
  })
}
```

### Rules
- Never call `fetch` or `axios` directly in components — always through hooks
- `staleTime` for menu data: 30s; for orders: 0 (always fresh from WS)
- Use optimistic updates for availability toggles (feels instant for the user)

---

## Forms (React Hook Form + Zod)

```tsx
// Always define schema first, derive types from it
const productFormSchema = z.object({
  name: z.string().min(2, 'Mínimo 2 caracteres').max(100),
  price: z.coerce.number().positive('El precio debe ser mayor a 0'),
  categoryId: z.string().cuid('Categoría requerida'),
  isAvailable: z.boolean(),
  description: z.string().max(500).optional(),
})

type ProductFormValues = z.infer<typeof productFormSchema>

// In component:
const form = useForm<ProductFormValues>({
  resolver: zodResolver(productFormSchema),
  defaultValues: { isAvailable: true }
})
```

### Rules
- Every form field must show inline error messages
- Disable submit button while `isSubmitting`
- Show loading state on the submit button (spinner)
- On success: close modal/drawer, show toast, don't reset form manually (let React Query refetch)
- Never use uncontrolled inputs for important data

---

## Tailwind CSS Conventions

### Base config
```ts
// tailwind.config.ts — extend with brand colors
theme: {
  extend: {
    colors: {
      brand: {
        50: '...',  // Define your palette
        500: '...',
        900: '...',
      }
    }
  }
}
```

### Class organization (order matters for readability)
Follow this order in className strings:
1. Layout (flex, grid, block)
2. Sizing (w-, h-)
3. Spacing (p-, m-)
4. Typography (text-, font-)
5. Colors (bg-, text-, border-)
6. Effects (shadow-, rounded-, opacity-)
7. States (hover:, focus:, disabled:)
8. Responsive (sm:, md:, lg:)

Use `cn()` utility (clsx + tailwind-merge) for conditional classes:
```tsx
import { cn } from '@/lib/utils'

<div className={cn(
  'rounded-lg border p-4',
  isActive && 'border-brand-500 bg-brand-50',
  isDisabled && 'opacity-50 cursor-not-allowed'
)} />
```

### Rules
- No inline `style={{}}` unless absolutely necessary (animations, dynamic values)
- Prefer Tailwind utilities over custom CSS
- Use `@apply` in CSS files sparingly — only for truly reusable base styles
- Dark mode: implement from the start with `dark:` variants

---

## Real-time Orders (WebSocket)

```ts
// stores/wsStore.ts — Zustand store manages WS connection
// features/orders/useOrdersWS.ts — hook that components consume

// On mount: connect to ws://api/ws?token=<accessToken>&branchId=<id>
// On message: parse event, update orders via queryClient.setQueryData
// On disconnect: exponential backoff reconnect (max 5 attempts)
// On tab hidden: keep connection alive (orders can't be missed)
```

### WS event handling
```ts
// Handle events from server:
switch (event.type) {
  case 'ORDER_CREATED':
    queryClient.setQueryData(['orders'], (prev) => addOrder(prev, event.data))
    playNotificationSound() // Audio alert for new orders
    toast(`Nueva orden - Mesa ${event.data.table.name}`)
    break
  case 'ORDER_STATUS_UPDATED':
    queryClient.setQueryData(['orders'], (prev) => updateOrderStatus(prev, event.data))
    break
}
```

---

## Component Guidelines

### Component size limit
If a component exceeds ~150 lines, split it. Extract:
- Sub-components for repeated JSX sections
- Custom hooks for logic and state
- Helper functions to `lib/utils.ts`

### Props patterns
```tsx
// Prefer explicit props over spreading
// Bad:
<Input {...register('name')} />

// Good (when you need to add custom logic):
const { onChange, onBlur, ref } = register('name')
<Input onChange={onChange} onBlur={onBlur} ref={ref} />
```

### Loading and error states
Every data-fetching component must handle all three states:
```tsx
if (isLoading) return <TableSkeleton />
if (isError) return <ErrorState onRetry={refetch} />
return <ProductTable data={products} />
```

Never show a blank white screen during loading.

---

## Availability Toggle (Critical UX)

The product availability toggle is the most-used feature during service.
It must feel instant:

```ts
export function useToggleAvailability() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, isAvailable }: { id: string; isAvailable: boolean }) =>
      productsApi.patch(id, { isAvailable }),
    // Optimistic update: flip the toggle immediately
    onMutate: async ({ id, isAvailable }) => {
      await queryClient.cancelQueries({ queryKey: ['products'] })
      const prev = queryClient.getQueryData(['products'])
      queryClient.setQueryData(['products'], (old) =>
        old.data.map(p => p.id === id ? { ...p, isAvailable } : p)
      )
      return { prev }
    },
    // Rollback on error
    onError: (_, __, context) => {
      queryClient.setQueryData(['products'], context.prev)
      toast.error('No se pudo actualizar la disponibilidad')
    }
  })
}
```

---

## QR Code Generation

```tsx
import QRCode from 'qrcode.react'

// QR encodes the public menu URL for the table
const menuUrl = `${PUBLIC_MENU_URL}/${branchId}?table=${tableId}`

// Download as PNG
function downloadQR(tableId: string) {
  const canvas = document.getElementById(`qr-${tableId}`) as HTMLCanvasElement
  const url = canvas.toDataURL('image/png')
  const link = document.createElement('a')
  link.download = `mesa-${tableName}.png`
  link.href = url
  link.click()
}
```

---

## Axios Client

```ts
// api/client.ts
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: { 'Content-Type': 'application/json' }
})

// Request interceptor: attach access token
api.interceptors.request.use((config) => {
  const token = authStore.getState().accessToken
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Response interceptor: handle 401, refresh token, retry
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    if (error.response?.status === 401 && !error.config._retry) {
      error.config._retry = true
      await authStore.getState().refreshToken()
      return api(error.config)
    }
    return Promise.reject(error)
  }
)
```

---

## Environment Variables

```env
VITE_API_URL=http://localhost:3001/api/v1
VITE_WS_URL=ws://localhost:3001
VITE_PUBLIC_MENU_URL=http://localhost:3000
```

Prefix all vars with `VITE_` — only these are exposed to the browser.
Never put secrets in frontend env vars.

---

## Code Style

- TypeScript strict mode
- No `any` — use `unknown` + type guards or proper generics
- Prefer named exports; no default exports except page components and App.tsx
- Use absolute imports: `@/components/...` not `../../components/...`
- Avoid prop drilling more than 2 levels → use Zustand or TanStack Query
- Co-locate tests with components: `ProductForm.test.tsx` next to `ProductForm.tsx`
- All user-visible strings in Spanish (target market)
- Format with Prettier, lint with ESLint + `eslint-plugin-react-hooks`
