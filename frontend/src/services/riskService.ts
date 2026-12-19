
import api from './api'
import type { Train } from './trainService'

export interface RiskResult {
  success: boolean
  data_source?: string
  first_train: Train
  second_train: Train
  transfer_station: string
  available_minutes: number
  required_transfer_minutes: number
  buffer_minutes: number
  transfer?: {
    arrival_platform?: number
    departure_platform?: number
    platform_difference?: number
    estimated_minutes?: number
    required_minutes?: number
  }
  confidence?: {
    level: string
    score: number
    message?: string
  }
  risk: {
    level: string
    color?: string
    message: string
  }
  alert_required?: boolean
  recommendation: string
}

export interface RiskRequest {
  first_train: string
  second_train: string
  journey_date: string
  second_train_date: string
  luggage: boolean
  elderly: boolean
  wheelchair: boolean
}

export async function calculateConnectionRisk(
  request: RiskRequest,
): Promise<RiskResult> {
  const response = await api.post<RiskResult>(
    '/risk/calculate',
    request,
  )

  if (!response.data.success) {
    throw new Error('Risk calculation failed.')
  }

  return response.data
}
