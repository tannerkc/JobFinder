import { useCallback } from 'react'
import { Upload, FileText, Trash2, Check } from 'lucide-react'
import { PageWrapper } from '@/components/layout/page-wrapper'
import { EmptyState } from '@/components/shared/empty-state'
import { ListSkeleton } from '@/components/shared/loading-skeleton'
import { useResumes, useUploadResume, useActivateResume, useDeleteResume } from '@/hooks/use-resumes'
import { formatDate } from '@/lib/utils'

export default function ResumePage() {
  const { data, isLoading } = useResumes()
  const upload = useUploadResume()
  const activate = useActivateResume()
  const deleteResume = useDeleteResume()

  const resumes = data?.data || []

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
    <PageWrapper title="Resume" description="Upload and manage your resumes">
      {/* Upload area */}
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
        className="border-2 border-dashed rounded-lg p-8 text-center mb-6 hover:border-primary/50 transition-colors"
      >
        <Upload className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
        <p className="text-sm text-muted-foreground mb-2">
          Drag and drop a PDF or DOCX file, or{' '}
          <label className="text-primary hover:underline cursor-pointer">
            browse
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
          title="No resumes uploaded"
          description="Upload a PDF or DOCX resume to enable job matching."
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
                      {resume.is_active && (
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
                    {!resume.is_active && (
                      <button
                        onClick={() => activate.mutate(resume.id)}
                        className="rounded-md h-8 px-3 text-xs border border-input hover:bg-accent"
                      >
                        Set Active
                      </button>
                    )}
                    <button
                      onClick={() => deleteResume.mutate(resume.id)}
                      className="p-2 rounded-md hover:bg-destructive/10 text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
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
