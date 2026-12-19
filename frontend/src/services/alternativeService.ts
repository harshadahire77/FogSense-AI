
import api from './api'

export interface AlternativeRequest {
  first_train: string
  second_train: string
  journey_date: string
  second_train_date: string
  luggage: boolean
  elderly: boolean
  wheelchair: boolean
  search_next_day: boolean
  max_results?: number
  minimum_buffer_minutes?: number
}

export interface AlternativeTrain {
  train_number: string
  train_name: string
  source: string
  destination: string
  journey_date: string
  scheduled_departure?: string | null
  expected_departure?: string | null
  expected_arrival?: string | null
  waiting_minutes: number
  journey_duration_minutes: number
  required_transfer_minutes: number
  buffer_minutes: number
  connection_risk: string
  recommendation_score: number
  recommended: boolean
  status?: string
}

export interface AlternativeResponse {
  success: boolean
  data_source: string
  is_live: boolean
  total_alternatives: number
  recommended_train: AlternativeTrain | null
  alternatives: AlternativeTrain[]
  message: string
}

export async function searchRecommendedAlternatives(
  request: AlternativeRequest,
): Promise<AlternativeResponse> {
  const response = await api.post<AlternativeResponse>(
    '/alternatives/search',
    request,
  )

  if (!response.data.success) {
    throw new Error('Alternative train search failed.')
  }

  return response.data
}
