
import api from './api'

export interface Station {
  station_code: string
  station_name: string
  city?: string
  state?: string
  platforms?: number
}


export interface Train {
  train_number: string
  train_name: string
  source: string
  destination: string

  departure?: string
  arrival?: string

  scheduled_departure?: string
  scheduled_arrival?: string
  expected_departure?: string
  expected_arrival?: string

  departure_platform?: number
  arrival_platform?: number
  delay_minutes?: number
  status?: string
  is_live?: boolean


}

type ApiPayload = {
  success?: boolean
  stations?: Station[]
  trains?: Train[]
  data?: unknown
}

function extractArray<T>(
  payload: unknown,
  key: 'stations' | 'trains',
): T[] {
  if (Array.isArray(payload)) {
    return payload as T[]
  }

  if (!payload || typeof payload !== 'object') {
    return []
  }

  const body = payload as ApiPayload
  const data = body.data

  if (Array.isArray(body[key])) {
    return body[key] as T[]
  }

  if (Array.isArray(data)) {
    return data as T[]
  }

  if (data && typeof data === 'object') {
    const nested = data as Record<string, unknown>

    if (Array.isArray(nested[key])) {
      return nested[key] as T[]
    }
  }

  return []
}

export async function getStations(): Promise<Station[]> {
  const response = await api.get<unknown>('/stations')
  const payload = response.data

  if (
    payload &&
    typeof payload === 'object' &&
    'success' in payload &&
    (payload as { success?: boolean }).success === false
  ) {
    throw new Error('Stations API returned success: false.')
  }

  const stations = extractArray<Station>(payload, 'stations')

  if (
    stations.some(
      (station) =>
        !station.station_code || !station.station_name,
    )
  ) {
    throw new Error('Stations API returned an unexpected data format.')
  }

  return stations
}

export async function getTrainsBetween(
  source: string,
  destination: string,
): Promise<Train[]> {
  const response = await api.get<unknown>('/trains/between', {
    params: { source, destination },
  })

  const payload = response.data

  if (
    payload &&
    typeof payload === 'object' &&
    'success' in payload &&
    (payload as { success?: boolean }).success === false
  ) {
    throw new Error('Trains API returned success: false.')
  }

  const trains = extractArray<Train>(payload, 'trains')

  if (
    trains.some(
      (train) => !train.train_number || !train.train_name,
    )
  ) {
    throw new Error('Trains API returned an unexpected data format.')
  }

  return trains
}
