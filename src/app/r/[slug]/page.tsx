import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import {
  ChevronDown,
  Clock,
  Facebook,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react'
import type { ApiResponse } from '@/types'
import { API_BASE_PATH } from '@/lib/api/endpoints'
import { whatsappUrl } from '@/lib/utils/whatsapp'
import { PublicHeader } from './_components/PublicHeader'
import { MenuExplorer, type DisplayCategory } from './_components/MenuExplorer'

// ── Types (public, unauthenticated endpoints — not the internal apiClient) ──
// This page is purely informational: it shows the menu so visitors can browse
// it before coming in, but never lets them order. Ordering only happens
// in-store, by scanning the table's QR code into the separate `menu` app.

interface PublicBranchSchedule {
  dayOfWeek: number
  opensAt: string
  closesAt: string
  isClosed: boolean
}

interface PublicBranch {
  id: string
  name: string
  address: string | null
  phone: string | null
  latitude: number | null
  longitude: number | null
  schedules: PublicBranchSchedule[]
}

interface PublicLandingBanner {
  heroImageUrl: string | null
  kicker: string | null
  title: string | null
  tagline: string | null
  subtitle: string | null
}

interface PublicLandingStory {
  kicker: string | null
  heading: string | null
  paragraph1: string | null
  paragraph2: string | null
  stat1Value: string | null
  stat1Label: string | null
  stat2Value: string | null
  stat2Label: string | null
  stat3Value: string | null
  stat3Label: string | null
  primaryImageUrl: string | null
  secondaryImageUrl: string | null
}

interface PublicLandingSpace {
  kicker: string | null
  heading: string | null
  paragraph: string | null
  image1Url: string | null
  image2Url: string | null
  image3Url: string | null
  image4Url: string | null
}

interface PublicLandingFooter {
  kicker: string | null
  heading: string | null
  email: string | null
  instagramUrl: string | null
  facebookUrl: string | null
}

interface PublicRestaurantProfile {
  restaurant: {
    id: string
    name: string
    slug: string
    logoUrl: string | null
  }
  branches: PublicBranch[]
  banner: PublicLandingBanner | null
  story: PublicLandingStory | null
  space: PublicLandingSpace | null
  footer: PublicLandingFooter | null
}

interface PublicPromotion {
  label: string | null
  type: string
  value: number
}

interface PublicProduct {
  id: string
  name: string
  description: string | null
  price: number
  imageUrl: string | null
  thumbnailUrl: string | null
  isAvailable: boolean
  tags: string[]
  promotion: PublicPromotion | null
}

interface PublicCategory {
  id: string
  name: string
  products: PublicProduct[]
}

// ── Data fetching ────────────────────────────────────────────────────────────

async function getRestaurantProfile(slug: string): Promise<PublicRestaurantProfile | null> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL
  const res = await fetch(`${apiUrl}${API_BASE_PATH}/public/restaurants/${slug}`, {
    next: { revalidate: 300 },
  })

  if (res.status === 404) return null
  if (!res.ok) throw new Error(`Failed to load restaurant profile (${res.status})`)

  const body = (await res.json()) as ApiResponse<PublicRestaurantProfile>
  return body.data
}

/** Read-only menu for a branch — reuses the same public endpoint the `menu` app calls. */
async function getBranchMenu(slug: string, branchId: string): Promise<PublicCategory[]> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL
  const res = await fetch(`${apiUrl}${API_BASE_PATH}/menu/${slug}/${branchId}`, {
    next: { revalidate: 300 },
  })

  if (!res.ok) return []

  const body = (await res.json()) as ApiResponse<{ menu: { categories: PublicCategory[] } }>
  return body.data.menu.categories
}

function getEffectivePrice(price: number, promotion: PublicPromotion | null): number {
  if (!promotion) return price
  if (promotion.type === 'PERCENTAGE') return Math.max(0, price * (1 - promotion.value / 100))
  if (promotion.type === 'FIXED_AMOUNT') return Math.max(0, price - promotion.value)
  return price
}

function formatPrice(value: number): string {
  return `€${value.toFixed(2)}`
}

function toDisplayCategories(categories: PublicCategory[]): DisplayCategory[] {
  return categories.map((category) => ({
    id: category.id,
    name: category.name,
    products: category.products.map((product) => {
      const effectivePrice = getEffectivePrice(product.price, product.promotion)
      return {
        id: product.id,
        name: product.name,
        description: product.description,
        isAvailable: product.isAvailable,
        price: formatPrice(effectivePrice),
        originalPrice: product.promotion ? formatPrice(product.price) : null,
      }
    }),
  }))
}

function mapsSearchUrl(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`
}

function mapsEmbedUrl(query: string): string {
  return `https://www.google.com/maps?q=${encodeURIComponent(query)}&output=embed`
}

/** Prefer exact coordinates when set — falls back to a text search by address. */
function branchMapQuery(branch: {
  address: string | null
  latitude: number | null
  longitude: number | null
}): string | null {
  if (branch.latitude !== null && branch.longitude !== null) {
    return `${branch.latitude},${branch.longitude}`
  }
  return branch.address
}

function resolveImageUrl(path: string): string {
  if (path.startsWith('http')) return path
  return `${process.env.NEXT_PUBLIC_API_URL ?? ''}${path}`
}

// ── Schedule display — groups consecutive days sharing the same hours ──────

const DAY_LABELS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']
const DAY_DISPLAY_ORDER = [1, 2, 3, 4, 5, 6, 0] // Monday-first

function scheduleKey(s: PublicBranchSchedule): string {
  return s.isClosed ? 'closed' : `${s.opensAt}-${s.closesAt}`
}

function formatScheduleRows(schedules: PublicBranchSchedule[]): { label: string; hours: string }[] {
  const byDay = new Map(schedules.map((s) => [s.dayOfWeek, s]))
  const ordered = DAY_DISPLAY_ORDER.map((d) => byDay.get(d)).filter(
    (s): s is PublicBranchSchedule => !!s,
  )
  if (ordered.length === 0) return []

  const rows: { label: string; hours: string }[] = []
  let i = 0
  while (i < ordered.length) {
    let j = i
    while (j + 1 < ordered.length && scheduleKey(ordered[j + 1]) === scheduleKey(ordered[i])) j++
    const label =
      i === j
        ? DAY_LABELS[ordered[i].dayOfWeek]
        : `${DAY_LABELS[ordered[i].dayOfWeek]} – ${DAY_LABELS[ordered[j].dayOfWeek]}`
    const hours = ordered[i].isClosed ? 'Cerrado' : `${ordered[i].opensAt} – ${ordered[i].closesAt}`
    rows.push({ label, hours })
    i = j + 1
  }
  return rows
}

// ── SEO — Open Graph tags, since this page is meant to be shared ───────────

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const profile = await getRestaurantProfile(slug)

  if (!profile) return { title: 'Restaurante no encontrado' }

  const { restaurant, branches } = profile
  const description = branches.length
    ? `Conocé nuestras ${branches.length} sucursales y descubrí el menú.`
    : 'Descubrí nuestro menú.'

  return {
    title: restaurant.name,
    description,
    openGraph: {
      title: restaurant.name,
      description,
      images: restaurant.logoUrl ? [{ url: resolveImageUrl(restaurant.logoUrl) }] : undefined,
    },
  }
}

// ── Page ───────────────────────────────────────────────────────────────────

export default async function RestaurantLandingPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const profile = await getRestaurantProfile(slug)

  if (!profile) notFound()

  const { restaurant, branches, banner, story, space, footer } = profile

  const footerKicker = footer?.kicker || 'Vení a conocernos'
  const footerHeading = footer?.heading || 'Te estamos esperando'

  const storyPrimaryImageUrl = story?.primaryImageUrl
    ? resolveImageUrl(story.primaryImageUrl)
    : null
  const storySecondaryImageUrl = story?.secondaryImageUrl
    ? resolveImageUrl(story.secondaryImageUrl)
    : null

  const heroImageUrl = banner?.heroImageUrl ? resolveImageUrl(banner.heroImageUrl) : null
  const heroKicker = banner?.kicker || 'Te damos la bienvenida'
  const heroTitle = banner?.title || restaurant.name
  const heroTagline = banner?.tagline || 'Buena comida, buena compañía.'
  const heroSubtitle =
    banner?.subtitle ||
    (branches.length > 1
      ? `Descubrí nuestras ${branches.length} sucursales y todo lo que tenemos para vos.`
      : 'Descubrí todo lo que tenemos para vos.')

  const branchMenus = await Promise.all(
    branches.map((branch) => getBranchMenu(restaurant.slug, branch.id)),
  )

  const categoriesByBranch = branchMenus.map(toDisplayCategories)
  const primaryBranch = branches[0] as PublicBranch | undefined
  const primaryMapQuery = primaryBranch ? branchMapQuery(primaryBranch) : null

  const spaceKicker = space?.kicker || 'Nuestro espacio'
  const spaceHeading = space?.heading || 'Un lugar pensado para vos'
  const spaceParagraph =
    space?.paragraph ||
    'Ambiente cuidado, buena atención y la mejor compañía. Un espacio pensado para que cada visita se sienta especial.'

  // Owner-uploaded photos of the venue take priority; without them the
  // gallery falls back to product images pulled from the menu.
  const spaceImages = [space?.image1Url, space?.image2Url, space?.image3Url, space?.image4Url]
    .filter((url): url is string => Boolean(url))
    .map(resolveImageUrl)

  const productImages = Array.from(
    new Set(
      branchMenus
        .flat()
        .flatMap((category) => category.products)
        .map((product) => product.imageUrl ?? product.thumbnailUrl)
        .filter((url): url is string => Boolean(url))
        .map(resolveImageUrl),
    ),
  ).slice(0, 4)

  const galleryImages = spaceImages.length > 0 ? spaceImages : productImages

  return (
    <div className="min-h-screen bg-main-bg">
      <PublicHeader
        restaurantName={restaurant.name}
        logoUrl={restaurant.logoUrl ? resolveImageUrl(restaurant.logoUrl) : null}
        phone={primaryBranch?.phone ?? null}
        showHistoria={story !== null}
        showGallery={galleryImages.length > 0}
      />

      {/* ── Hero ──────────────────────────────────────────────────────── */}
      <header id="inicio" className="relative min-h-screen flex items-center overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: heroImageUrl ? `url(${heroImageUrl})` : undefined,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            background: heroImageUrl
              ? undefined
              : `radial-gradient(ellipse 80% 60% at 20% 10%, #d9613e 0%, transparent 62%),
                 radial-gradient(ellipse 70% 70% at 85% 90%, #5e1e0a 0%, transparent 58%),
                 #2a1710`,
          }}
        />
        {heroImageUrl && <div className="absolute inset-0 bg-espresso/55" />}
        <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 lg:px-16 w-full py-32">
          <div className="max-w-xl text-left">
            <p className="font-script text-cream/80 text-3xl mb-2">{heroKicker}</p>
            <h1
              className="font-display font-light leading-[1.05] text-cream mb-2"
              style={{ fontSize: 'clamp(44px, 7vw, 72px)' }}
            >
              {heroTitle}
            </h1>
            <p className="font-display italic text-cream/85 text-xl leading-snug mb-6">
              {heroTagline}
            </p>
            <p className="text-cream/70 text-lg md:text-xl leading-relaxed mb-10">{heroSubtitle}</p>
            <div className="flex flex-wrap gap-4">
              <a
                href="#menu"
                className="bg-terra hover:bg-terra-dark transition-colors text-cream text-xs font-medium uppercase tracking-[0.15em] px-8 py-3.5 rounded-sm"
              >
                Ver menú
              </a>
              {primaryMapQuery && (
                <a
                  href={mapsSearchUrl(primaryMapQuery)}
                  target="_blank"
                  rel="noreferrer"
                  className="border border-cream/40 hover:border-cream/80 transition-colors text-cream text-xs font-medium uppercase tracking-[0.15em] px-8 py-3.5 rounded-sm"
                >
                  Cómo llegar
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="absolute bottom-10 inset-x-0 flex flex-col items-center gap-2 text-cream/50">
          <span className="text-[10px] font-medium uppercase tracking-[0.2em]">Descubrí</span>
          <ChevronDown className="w-4 h-4 animate-bounce" strokeWidth={1.5} />
        </div>
      </header>

      {/* ── Historia ──────────────────────────────────────────────────── */}
      {story && (
        <section
          id="historia"
          className="bg-warm-white px-6 md:px-12 lg:px-16 py-20 md:py-28 scroll-mt-[72px]"
        >
          <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-14 items-center">
            <div>
              {story.kicker && (
                <p className="font-script text-terra text-2xl mb-1.5">{story.kicker}</p>
              )}
              {story.heading && (
                <h2
                  className="font-display font-normal text-espresso leading-tight mb-5"
                  style={{ fontSize: 'clamp(30px, 4vw, 44px)' }}
                >
                  {story.heading}
                </h2>
              )}
              {story.paragraph1 && (
                <p className="text-espresso-mid/70 leading-relaxed mb-4">{story.paragraph1}</p>
              )}
              {story.paragraph2 && (
                <p className="text-espresso-mid/70 leading-relaxed mb-6">{story.paragraph2}</p>
              )}
              {(story.stat1Value || story.stat2Value || story.stat3Value) && (
                <div className="flex flex-wrap gap-8 pt-6 border-t border-border">
                  {story.stat1Value && (
                    <div>
                      <p className="font-display text-terra text-3xl">{story.stat1Value}</p>
                      <p className="text-espresso-mid/50 text-[11px] uppercase tracking-wide mt-1">
                        {story.stat1Label}
                      </p>
                    </div>
                  )}
                  {story.stat2Value && (
                    <div>
                      <p className="font-display text-terra text-3xl">{story.stat2Value}</p>
                      <p className="text-espresso-mid/50 text-[11px] uppercase tracking-wide mt-1">
                        {story.stat2Label}
                      </p>
                    </div>
                  )}
                  {story.stat3Value && (
                    <div>
                      <p className="font-display text-terra text-3xl">{story.stat3Value}</p>
                      <p className="text-espresso-mid/50 text-[11px] uppercase tracking-wide mt-1">
                        {story.stat3Label}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {(storyPrimaryImageUrl || storySecondaryImageUrl) && (
              <div className="relative h-[420px] md:h-[480px]">
                {storyPrimaryImageUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={storyPrimaryImageUrl}
                    alt=""
                    className="absolute top-0 right-0 w-[68%] h-[75%] object-cover rounded-2xl shadow-xl"
                  />
                )}
                {storySecondaryImageUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={storySecondaryImageUrl}
                    alt=""
                    className="absolute bottom-0 left-0 w-[55%] h-[60%] object-cover rounded-2xl border-[6px] border-warm-white shadow-2xl"
                  />
                )}
              </div>
            )}
          </div>
        </section>
      )}

      {/* ── Menu ──────────────────────────────────────────────────────── */}
      <section
        id="menu"
        className="bg-main-bg px-6 md:px-12 lg:px-16 py-20 md:py-28 scroll-mt-[72px]"
      >
        <div className="max-w-4xl mx-auto text-center mb-14">
          <p className="font-script text-terra text-2xl mb-1.5">Nuestra carta</p>
          <h2
            className="font-display font-normal text-espresso mb-4"
            style={{ fontSize: 'clamp(36px, 5vw, 52px)' }}
          >
            Descubrí nuestro menú
          </h2>
          <p className="text-espresso-mid/60 max-w-xl mx-auto leading-relaxed text-lg">
            Ingredientes frescos, técnicas cuidadas y el mimo de siempre en cada plato.
          </p>
        </div>

        {branches.length === 0 ? (
          <p className="text-center text-espresso-mid/60">Todavía no hay sucursales disponibles.</p>
        ) : (
          <MenuExplorer
            branches={branches.map((b) => ({ id: b.id, name: b.name }))}
            categoriesByBranch={categoriesByBranch}
          />
        )}
      </section>

      {/* ── Nosotros + Galería ───────────────────────────────────────── */}
      <section
        id="nosotros"
        className="bg-warm-white px-6 md:px-12 lg:px-16 py-20 md:py-28 scroll-mt-[72px]"
      >
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-10 items-start mb-14">
          <div>
            <p className="font-script text-terra text-2xl mb-1.5">{spaceKicker}</p>
            <h2
              className="font-display font-normal text-espresso leading-tight"
              style={{ fontSize: 'clamp(28px, 3.5vw, 40px)' }}
            >
              {spaceHeading}
            </h2>
          </div>
          <p className="text-espresso-mid/70 leading-relaxed md:pt-2">{spaceParagraph}</p>
        </div>

        {galleryImages.length > 0 && (
          <div id="galeria" className="max-w-7xl mx-auto scroll-mt-24">
            {galleryImages.length >= 3 ? (
              <div className="grid grid-cols-2 gap-4" style={{ gridTemplateRows: '160px 160px' }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={galleryImages[0]}
                  alt=""
                  className="row-span-2 w-full h-full object-cover rounded-xl"
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={galleryImages[1]}
                  alt=""
                  className="w-full h-full object-cover rounded-xl"
                />
                {galleryImages.length >= 4 ? (
                  <div className="grid grid-cols-2 gap-4">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={galleryImages[2]}
                      alt=""
                      className="w-full h-full object-cover rounded-xl"
                    />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={galleryImages[3]}
                      alt=""
                      className="w-full h-full object-cover rounded-xl"
                    />
                  </div>
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={galleryImages[2]}
                    alt=""
                    className="w-full h-full object-cover rounded-xl"
                  />
                )}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4">
                {galleryImages.map((src) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={src}
                    src={src}
                    alt=""
                    className="w-full h-[240px] object-cover rounded-xl"
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* ── Contacto ─────────────────────────────────────────────────── */}
      <section
        id="contacto"
        className="bg-espresso px-6 md:px-12 lg:px-16 py-20 md:py-28 scroll-mt-[72px]"
      >
        <div className="max-w-7xl mx-auto text-center mb-14">
          <p className="font-script text-cream/70 text-2xl mb-1.5">{footerKicker}</p>
          <h2
            className="font-display font-normal text-cream"
            style={{ fontSize: 'clamp(30px, 4vw, 44px)' }}
          >
            {footerHeading}
          </h2>
        </div>

        <div className="max-w-7xl mx-auto space-y-14">
          {branches.length === 0 && (
            <p className="text-center text-cream/50">Todavía no hay sucursales disponibles.</p>
          )}
          {branches.map((branch) => (
            <div
              key={branch.id}
              className="grid md:grid-cols-12 gap-10 items-stretch pb-14 border-b border-cream/10 last:border-0 last:pb-0"
            >
              <div className="md:col-span-5 space-y-6">
                {branches.length > 1 && (
                  <h3 className="font-display text-xl text-cream">{branch.name}</h3>
                )}

                {branch.address && (
                  <div className="flex gap-3">
                    <MapPin className="w-5 h-5 shrink-0 text-terra mt-0.5" strokeWidth={1.75} />
                    <div>
                      <p className="text-cream text-sm font-medium mb-0.5">Dirección</p>
                      <p className="text-cream/60 text-sm">{branch.address}</p>
                    </div>
                  </div>
                )}

                <div className="flex gap-3">
                  <Clock className="w-5 h-5 shrink-0 text-terra mt-0.5" strokeWidth={1.75} />
                  <div className="flex-1 min-w-0">
                    <p className="text-cream text-base font-medium mb-1">Horarios</p>
                    {(() => {
                      const rows = formatScheduleRows(branch.schedules)
                      return rows.length > 0 ? (
                        <div className="space-y-1">
                          {rows.map((row) => (
                            <div
                              key={row.label}
                              className="flex items-baseline justify-between gap-4 text-base"
                            >
                              <span className="text-cream/60">{row.label}</span>
                              <span className="text-cream/60 shrink-0">{row.hours}</span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-cream/50 text-base">Próximamente.</p>
                      )
                    })()}
                  </div>
                </div>

                {(branch.phone || footer?.email) && (
                  <div className="flex gap-3">
                    <Phone className="w-5 h-5 shrink-0 text-terra mt-0.5" strokeWidth={1.75} />
                    <div>
                      <p className="text-cream text-base font-medium mb-0.5">Contacto</p>
                      {branch.phone && <p className="text-cream/60 text-base">{branch.phone}</p>}
                      {footer?.email && (
                        <p className="flex items-center gap-1.5 text-cream/60 text-base mt-0.5">
                          <Mail className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                          {footer.email}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {(branch.phone || footer?.instagramUrl || footer?.facebookUrl) && (
                  <div className="flex gap-3 pt-1">
                    {branch.phone && (
                      <a
                        href={whatsappUrl(branch.phone)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center justify-center w-10 h-10 border border-cream/25 hover:border-cream/50 transition-colors rounded-sm text-cream"
                        aria-label="WhatsApp"
                      >
                        <MessageCircle className="w-4 h-4" strokeWidth={1.75} />
                      </a>
                    )}
                    {branch.phone && (
                      <a
                        href={`tel:${branch.phone}`}
                        className="inline-flex items-center justify-center w-10 h-10 border border-cream/25 hover:border-cream/50 transition-colors rounded-sm text-cream"
                        aria-label="Llamar"
                      >
                        <Phone className="w-4 h-4" strokeWidth={1.75} />
                      </a>
                    )}
                    {footer?.instagramUrl && (
                      <a
                        href={footer.instagramUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center justify-center w-10 h-10 border border-cream/25 hover:border-cream/50 transition-colors rounded-sm text-cream"
                        aria-label="Instagram"
                      >
                        <Instagram className="w-4 h-4" strokeWidth={1.75} />
                      </a>
                    )}
                    {footer?.facebookUrl && (
                      <a
                        href={footer.facebookUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center justify-center w-10 h-10 border border-cream/25 hover:border-cream/50 transition-colors rounded-sm text-cream"
                        aria-label="Facebook"
                      >
                        <Facebook className="w-4 h-4" strokeWidth={1.75} />
                      </a>
                    )}
                  </div>
                )}
              </div>

              <div className="md:col-span-7 min-h-[400px] h-full w-full rounded-xl overflow-hidden bg-cream/5">
                {branchMapQuery(branch) ? (
                  <iframe
                    title={`Mapa - ${branch.name}`}
                    src={mapsEmbedUrl(branchMapQuery(branch)!)}
                    className="w-full h-full border-0"
                    loading="lazy"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-cream/30 text-sm">
                    Ubicación próximamente.
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      <footer className="py-6 text-center text-xs text-cream/30 bg-espresso">
        Powered by Food Menu
      </footer>
    </div>
  )
}
