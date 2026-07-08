export interface LandingBanner {
  heroImageUrl: string | null
  kicker: string | null
  title: string | null
  tagline: string | null
  subtitle: string | null
}

export interface UpdateLandingBannerDto {
  kicker?: string | null
  title?: string | null
  tagline?: string | null
  subtitle?: string | null
  heroImage?: File
}

export interface LandingStory {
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

export interface UpdateLandingStoryDto {
  kicker?: string | null
  heading?: string | null
  paragraph1?: string | null
  paragraph2?: string | null
  stat1Value?: string | null
  stat1Label?: string | null
  stat2Value?: string | null
  stat2Label?: string | null
  stat3Value?: string | null
  stat3Label?: string | null
  primaryImage?: File
  secondaryImage?: File
}

export interface LandingSpace {
  kicker: string | null
  heading: string | null
  paragraph: string | null
  image1Url: string | null
  image2Url: string | null
  image3Url: string | null
  image4Url: string | null
}

export interface UpdateLandingSpaceDto {
  kicker?: string | null
  heading?: string | null
  paragraph?: string | null
  image1?: File
  image2?: File
  image3?: File
  image4?: File
}

export interface LandingFooter {
  kicker: string | null
  heading: string | null
  email: string | null
  instagramUrl: string | null
  facebookUrl: string | null
}

export interface UpdateLandingFooterDto {
  kicker?: string | null
  heading?: string | null
  email?: string | null
  instagramUrl?: string | null
  facebookUrl?: string | null
}
