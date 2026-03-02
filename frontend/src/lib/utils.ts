import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export function formatSalary(min?: number, max?: number, currency = 'USD'): string {
  const fmt = new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: 0 })
  if (min && max) return `${fmt.format(min)} - ${fmt.format(max)}`
  if (min) return `${fmt.format(min)}+`
  if (max) return `Up to ${fmt.format(max)}`
  return ''
}

export function parseCities(location: string | null | undefined): string[] {
  if (!location) return []
  return location.split('|').map((c) => c.trim()).filter(Boolean)
}

export function serializeCities(cities: string[]): string | undefined {
  return cities.length ? cities.join('|') : undefined
}

export function parseStates(state: string | null | undefined): string[] {
  if (!state) return []
  return state.split(',').map((s) => s.trim()).filter(Boolean)
}

export function serializeStates(states: string[]): string | undefined {
  return states.length ? states.join(',') : undefined
}

export function formatLocationSummary(location: string | null | undefined, state: string | null | undefined): string {
  const cities = parseCities(location)
  const states = parseStates(state)

  const parts: string[] = []
  if (cities.length) parts.push(cities.join(', '))
  if (states.length) parts.push(states.join(', '))

  return parts.length ? parts.join(' + ') : 'Nationwide'
}
