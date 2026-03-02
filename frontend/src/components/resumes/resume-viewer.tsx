import type { Resume } from '@/types/resume'

export function ResumeViewer({ resume }: { resume: Resume }) {
  return (
    <div className="rounded-lg border bg-card p-4">
      <h4 className="font-semibold mb-2">{resume.filename}</h4>
      <pre className="text-xs whitespace-pre-wrap bg-muted p-3 rounded-md max-h-96 overflow-y-auto">
        {resume.raw_text}
      </pre>
    </div>
  )
}
