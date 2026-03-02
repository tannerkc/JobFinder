import { useEffect, useState } from 'react'
import { Sparkles, AlertCircle, Loader2 } from 'lucide-react'
import { useGenerateSuggestions } from '@/hooks/use-suggestions'
import { cn } from '@/lib/utils'
import type { Suggestion } from '@/types/match'

const priorityColors: Record<string, string> = {
  high: 'border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950',
  medium: 'border-yellow-200 bg-yellow-50 dark:border-yellow-800 dark:bg-yellow-950',
  low: 'border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950',
}

const STATUS_MESSAGES = [
  'Analyzing your resume...',
  'Reading the job description...',
  'Comparing qualifications...',
  'Identifying skill gaps...',
  'Crafting suggestions...',
]

function SuggestionSkeleton() {
  return (
    <div className="space-y-3">
      {[0, 1, 2].map((i) => (
        <div key={i} className="rounded-md border border-input p-3 animate-pulse">
          <div className="flex items-center gap-2 mb-2">
            <div className="h-3 w-16 rounded bg-muted" />
            <div className="h-4 w-12 rounded bg-muted" />
          </div>
          <div className="space-y-1.5">
            <div className="h-3 w-full rounded bg-muted" />
            <div className="h-3 w-3/4 rounded bg-muted" />
          </div>
        </div>
      ))}
    </div>
  )
}

function useRotatingMessage(active: boolean, messages: string[], intervalMs = 4000) {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (!active) {
      setIndex(0)
      return
    }
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % messages.length)
    }, intervalMs)
    return () => clearInterval(timer)
  }, [active, messages.length, intervalMs])

  return messages[index]
}

export function SuggestionPanel({ jobId }: { jobId: string }) {
  const { mutate, data, isPending, isError } = useGenerateSuggestions()
  const suggestions = (data?.data || []) as Suggestion[]
  const statusMessage = useRotatingMessage(isPending, STATUS_MESSAGES)

  return (
    <div className="rounded-lg border bg-card p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold inline-flex items-center gap-2">
          <Sparkles className="h-4 w-4" /> AI Suggestions
        </h3>
        <button
          onClick={() => mutate(jobId)}
          disabled={isPending}
          className="inline-flex items-center gap-2 rounded-md text-sm h-8 px-3 border border-input hover:bg-accent disabled:opacity-50"
        >
          {isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          {isPending ? 'Generating...' : 'Get Suggestions'}
        </button>
      </div>

      {isPending && (
        <div>
          <p className="text-sm text-muted-foreground mb-3 inline-flex items-center gap-2">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            {statusMessage}
          </p>
          <SuggestionSkeleton />
        </div>
      )}

      {isError && !isPending && (
        <div className="flex items-center gap-2 text-sm text-destructive">
          <AlertCircle className="h-4 w-4" />
          Failed to generate suggestions. Check your Groq API key and network connection.
        </div>
      )}

      {suggestions.length > 0 && !isPending && (
        <div className="space-y-3">
          {suggestions.map((s, i) => (
            <div
              key={i}
              className={cn('rounded-md border p-3', priorityColors[s.priority] || 'border-input')}
            >
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-medium uppercase text-muted-foreground">{s.category}</span>
                <span className={cn(
                  'text-xs font-medium px-1.5 py-0.5 rounded capitalize',
                  s.priority === 'high' ? 'bg-red-200 text-red-800 dark:bg-red-800 dark:text-red-200' :
                  s.priority === 'medium' ? 'bg-yellow-200 text-yellow-800 dark:bg-yellow-800 dark:text-yellow-200' :
                  'bg-green-200 text-green-800 dark:bg-green-800 dark:text-green-200'
                )}>
                  {s.priority}
                </span>
              </div>
              <p className="text-sm">{s.suggestion}</p>
            </div>
          ))}
        </div>
      )}

      {!isPending && suggestions.length === 0 && !isError && (
        <p className="text-sm text-muted-foreground">
          Click "Get Suggestions" to receive AI-powered resume improvement tips for this job.
        </p>
      )}
    </div>
  )
}
