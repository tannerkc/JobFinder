import { useState } from 'react'
import { X } from 'lucide-react'
import { US_STATES } from '@/lib/constants'
import { parseCities, serializeCities, parseStates, serializeStates } from '@/lib/utils'

interface LocationSelectorProps {
  location: string | undefined
  state: string | undefined
  onChange: (value: { location: string | undefined; state: string | undefined }) => void
}

export function LocationSelector({ location, state, onChange }: LocationSelectorProps) {
  const cities = parseCities(location)
  const states = parseStates(state)
  const isNationwide = cities.length === 0 && states.length === 0

  const [cityInput, setCityInput] = useState('')

  const emit = (newCities: string[], newStates: string[]) => {
    onChange({
      location: serializeCities(newCities),
      state: serializeStates(newStates),
    })
  }

  const setNationwide = () => emit([], [])

  const addState = (code: string) => {
    if (code && !states.includes(code)) {
      emit(cities, [...states, code])
    }
  }

  const removeState = (code: string) => {
    emit(cities, states.filter((s) => s !== code))
  }

  const addCity = () => {
    const trimmed = cityInput.trim()
    if (trimmed && !cities.includes(trimmed)) {
      emit([...cities, trimmed], states)
      setCityInput('')
    }
  }

  const removeCity = (city: string) => {
    emit(cities.filter((c) => c !== city), states)
  }

  const handleCityKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      addCity()
    }
  }

  const availableStates = US_STATES.filter((s) => !states.includes(s.code))

  return (
    <div className="space-y-3">
      <div>
        <p className="text-sm font-bold">Where should we look?</p>
        <p className="mt-0.5 text-xs text-muted-foreground">Leave this nationwide or narrow the search with states and cities.</p>
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={setNationwide}
          className={`h-9 rounded-xl border px-3 text-sm font-semibold transition-colors ${
            isNationwide
              ? 'bg-primary text-primary-foreground border-primary'
              : 'border-input hover:bg-accent'
          }`}
        >
          Anywhere in the U.S.
        </button>
        {!isNationwide && <span className="inline-flex items-center rounded-xl bg-primary/10 px-3 text-xs font-bold text-primary">Using selected locations</span>}
      </div>

      {/* States section */}
      <div>
        <label className="mb-1.5 block text-xs font-bold text-muted-foreground">Add states</label>
        <select
          value=""
          onChange={(e) => addState(e.target.value)}
          className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
        >
          <option value="">Add a state...</option>
          {availableStates.map((s) => (
            <option key={s.code} value={s.code}>
              {s.code} - {s.name}
            </option>
          ))}
        </select>
        {states.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-2">
            {states.map((code) => (
              <span
                key={code}
                className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium"
              >
                {code}
                <button
                  type="button"
                  onClick={() => removeState(code)}
                  className="hover:text-destructive"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Cities section */}
      <div>
        <label className="mb-1.5 block text-xs font-bold text-muted-foreground">Add specific cities</label>
        <div className="flex gap-2">
          <input
            value={cityInput}
            onChange={(e) => setCityInput(e.target.value)}
            onKeyDown={handleCityKeyDown}
            placeholder="e.g. Austin, TX"
            className="h-10 min-w-0 flex-1 rounded-xl border border-input bg-background px-3 text-sm"
          />
          <button
            type="button"
            onClick={addCity}
            disabled={!cityInput.trim()}
            className="secondary-button h-10"
          >
            Add
          </button>
        </div>
        {cities.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-2">
            {cities.map((city) => (
              <span
                key={city}
                className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium"
              >
                {city}
                <button
                  type="button"
                  onClick={() => removeCity(city)}
                  className="hover:text-destructive"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
