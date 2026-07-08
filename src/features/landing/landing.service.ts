import { apiClient } from '@/lib/api/client'
import { LANDING_ENDPOINTS } from '@/lib/api/endpoints'
import { handleApiError } from '@/lib/api/errors'
import type { ApiResponse } from '@/types'
import type {
  LandingBanner,
  UpdateLandingBannerDto,
  LandingStory,
  UpdateLandingStoryDto,
  LandingSpace,
  UpdateLandingSpaceDto,
  LandingFooter,
  UpdateLandingFooterDto,
} from './types'

export const landingService = {
  async getBanner(): Promise<LandingBanner> {
    try {
      const { data } = await apiClient.get<ApiResponse<{ banner: LandingBanner }>>(
        LANDING_ENDPOINTS.GET_BANNER,
      )
      return data.data.banner
    } catch (error) {
      throw handleApiError(error)
    }
  },

  async updateBanner(dto: UpdateLandingBannerDto): Promise<LandingBanner> {
    try {
      const form = new FormData()
      if (dto.kicker !== undefined) form.append('kicker', dto.kicker ?? '')
      if (dto.title !== undefined) form.append('title', dto.title ?? '')
      if (dto.tagline !== undefined) form.append('tagline', dto.tagline ?? '')
      if (dto.subtitle !== undefined) form.append('subtitle', dto.subtitle ?? '')
      if (dto.heroImage) form.append('heroImage', dto.heroImage)

      const { data } = await apiClient.put<ApiResponse<{ banner: LandingBanner }>>(
        LANDING_ENDPOINTS.UPDATE_BANNER,
        form,
      )
      return data.data.banner
    } catch (error) {
      throw handleApiError(error)
    }
  },

  async getStory(): Promise<LandingStory> {
    try {
      const { data } = await apiClient.get<ApiResponse<{ story: LandingStory }>>(
        LANDING_ENDPOINTS.GET_STORY,
      )
      return data.data.story
    } catch (error) {
      throw handleApiError(error)
    }
  },

  async updateStory(dto: UpdateLandingStoryDto): Promise<LandingStory> {
    try {
      const form = new FormData()
      if (dto.kicker !== undefined) form.append('kicker', dto.kicker ?? '')
      if (dto.heading !== undefined) form.append('heading', dto.heading ?? '')
      if (dto.paragraph1 !== undefined) form.append('paragraph1', dto.paragraph1 ?? '')
      if (dto.paragraph2 !== undefined) form.append('paragraph2', dto.paragraph2 ?? '')
      if (dto.stat1Value !== undefined) form.append('stat1Value', dto.stat1Value ?? '')
      if (dto.stat1Label !== undefined) form.append('stat1Label', dto.stat1Label ?? '')
      if (dto.stat2Value !== undefined) form.append('stat2Value', dto.stat2Value ?? '')
      if (dto.stat2Label !== undefined) form.append('stat2Label', dto.stat2Label ?? '')
      if (dto.stat3Value !== undefined) form.append('stat3Value', dto.stat3Value ?? '')
      if (dto.stat3Label !== undefined) form.append('stat3Label', dto.stat3Label ?? '')
      if (dto.primaryImage) form.append('primaryImage', dto.primaryImage)
      if (dto.secondaryImage) form.append('secondaryImage', dto.secondaryImage)

      const { data } = await apiClient.put<ApiResponse<{ story: LandingStory }>>(
        LANDING_ENDPOINTS.UPDATE_STORY,
        form,
      )
      return data.data.story
    } catch (error) {
      throw handleApiError(error)
    }
  },

  async getSpace(): Promise<LandingSpace> {
    try {
      const { data } = await apiClient.get<ApiResponse<{ space: LandingSpace }>>(
        LANDING_ENDPOINTS.GET_SPACE,
      )
      return data.data.space
    } catch (error) {
      throw handleApiError(error)
    }
  },

  async updateSpace(dto: UpdateLandingSpaceDto): Promise<LandingSpace> {
    try {
      const form = new FormData()
      if (dto.kicker !== undefined) form.append('kicker', dto.kicker ?? '')
      if (dto.heading !== undefined) form.append('heading', dto.heading ?? '')
      if (dto.paragraph !== undefined) form.append('paragraph', dto.paragraph ?? '')
      if (dto.image1) form.append('image1', dto.image1)
      if (dto.image2) form.append('image2', dto.image2)
      if (dto.image3) form.append('image3', dto.image3)
      if (dto.image4) form.append('image4', dto.image4)

      const { data } = await apiClient.put<ApiResponse<{ space: LandingSpace }>>(
        LANDING_ENDPOINTS.UPDATE_SPACE,
        form,
      )
      return data.data.space
    } catch (error) {
      throw handleApiError(error)
    }
  },

  async getFooter(): Promise<LandingFooter> {
    try {
      const { data } = await apiClient.get<ApiResponse<{ footer: LandingFooter }>>(
        LANDING_ENDPOINTS.GET_FOOTER,
      )
      return data.data.footer
    } catch (error) {
      throw handleApiError(error)
    }
  },

  async updateFooter(dto: UpdateLandingFooterDto): Promise<LandingFooter> {
    try {
      const { data } = await apiClient.put<ApiResponse<{ footer: LandingFooter }>>(
        LANDING_ENDPOINTS.UPDATE_FOOTER,
        dto,
      )
      return data.data.footer
    } catch (error) {
      throw handleApiError(error)
    }
  },
}
