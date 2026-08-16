import { useCallback, useState } from 'react'
import { Upload, FileText, Trash2, Check, ArrowRightLeft } from 'lucide-react'
import { PageWrapper } from '@/components/layout/page-wrapper'
import { EmptyState } from '@/components/shared/empty-state'
import { ListSkeleton } from '@/components/shared/loading-skeleton'
import { useResumes, useUploadResume, useActivateResume, useDeleteResume, useMoveResume } from '@/hooks/use-resumes'
import { useProfileStore } from '@/stores/profile-store'
import { formatDate } from '@/lib/utils'

export default function ResumePage() {
  const { data, isLoading } = useResumes()
  const upload = useUploadResume()
  const activate = useActivateResume()
  const deleteResume = useDeleteResume()
  const moveResume = useMoveResume()
  const profiles = useProfileStore((s) => s.profiles)
  const activeProfileId = useProfileStore((s) => s.activeProfileId)
  const [movingId, setMovingId] = useState<number | null>(null)
  const [moveTarget, setMoveTarget] = useState<number | undefined>()

  const resumes = data?.data || []
  const otherProfiles = profiles.filter((p) => p.id !== activeProfileId)

  function startMove(resumeId: number) {
    setMovingId(resumeId)
    setMoveTarget(otherProfiles[0]?.id)
  }

  function confirmMove() {
    if (movingId == null || moveTarget == null) return
    moveResume.mutate({ id: movingId, targetProfileId: moveTarget })
    setMovingId(null)
  }

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      const file = e.dataTransfer.files[0]
      if (file && (file.type === 'application/pdf' || file.name.endsWith('.docx'))) {
        upload.mutate(file)
      }
    },
    [upload],
  )

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) upload.mutate(file)
  }

  return (
    <PageWrapper title="Your resume" description="Choose the resume JobFinder uses to score and explain job matches">
      {/* Upload area */}
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
        className="border-2 border-dashed rounded-lg p-8 text-center mb-6 hover:border-primary/50 transition-colors"
      >
        <Upload className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
        <p className="text-sm text-muted-foreground mb-2">
          Drop a PDF or DOCX here, or{' '}
          <label className="text-primary hover:underline cursor-pointer">
            choose a file
            <input
              type="file"
              accept=".pdf,.docx"
              onChange={handleFileSelect}
              className="hidden"
            />
          </label>
        </p>
        {upload.isPending && <p className="text-sm text-primary">Uploading and parsing...</p>}
        {upload.isError && <p className="text-sm text-destructive">Upload failed. Please try again.</p>}
      </div>

      {/* Resume list */}
      {isLoading ? (
        <ListSkeleton count={2} />
      ) : resumes.length === 0 ? (
        <EmptyState
          icon={<FileText className="h-12 w-12" />}
          title="Add a resume to unlock match scores"
          description="JobFinder reads the skills and experience in your resume, then compares them with every role it finds."
        />
      ) : (
        <div className="space-y-4">
          {resumes.map((resume) => {
            const skills: string[] = resume.parsed_skills ? JSON.parse(resume.parsed_skills) : []
            return (
              <div key={resume.id} className="rounded-lg border bg-card p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <FileText className="h-5 w-5 text-muted-foreground" />
                      <h3 className="font-semibold">{resume.filename}</h3>
                      {Boolean(resume.is_active) && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-300 text-xs px-2 py-0.5">
                          <Check className="h-3 w-3" /> Active
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Uploaded {formatDate(resume.uploaded_at)} &middot; {resume.file_type.toUpperCase()}
                    </p>
                    {(resume.parsed_name || resume.parsed_email) && (
                      <p className="text-sm mt-2">
                        {resume.parsed_name} {resume.parsed_email && `(${resume.parsed_email})`}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {movingId === resume.id ? (
                      <>
                        <select
                          value={moveTarget}
                          onChange={(e) => setMoveTarget(Number(e.target.value))}
                          className="h-8 rounded-md border border-input bg-background px-2 text-xs"
                        >
                          {otherProfiles.map((p) => (
                            <option key={p.id} value={p.id}>{p.name}</option>
                          ))}
                        </select>
                        <button
                          onClick={confirmMove}
                          disabled={moveResume.isPending}
                          className="rounded-md h-8 px-3 text-xs bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
                        >
                          Move
                        </button>
                        <button
                          onClick={() => setMovingId(null)}
                          className="rounded-md h-8 px-3 text-xs border border-input hover:bg-accent"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        {!Boolean(resume.is_active) && (
                          <button
                            onClick={() => activate.mutate(resume.id)}
                            className="rounded-md h-8 px-3 text-xs border border-input hover:bg-accent"
                          >
                            Use for matching
                          </button>
                        )}
                        {otherProfiles.length > 0 && (
                          <button
                            onClick={() => startMove(resume.id)}
                            className="p-2 rounded-md hover:bg-accent text-muted-foreground"
                            title="Move to another profile"
                          >
                            <ArrowRightLeft className="h-4 w-4" />
                          </button>
                        )}
                        <button
                          onClick={() => deleteResume.mutate(resume.id)}
                          className="p-2 rounded-md hover:bg-destructive/10 text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* Skills */}
                {skills.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {skills.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                )}

                {/* Preview */}
                {resume.raw_text && (
                  <details className="mt-4">
                    <summary className="text-sm text-muted-foreground cursor-pointer hover:text-foreground">
                      View extracted text
                    </summary>
                    <pre className="mt-2 rounded-md bg-muted p-4 text-xs whitespace-pre-wrap max-h-64 overflow-y-auto">
                      {resume.raw_text}
                    </pre>
                  </details>
                )}
              </div>
            )
          })}
        </div>
      )}
    </PageWrapper>
  )
}
