import { useCallback } from 'react'
import { Upload } from 'lucide-react'
import { useUploadResume } from '@/hooks/use-resumes'

export function ResumeUploader() {
  const upload = useUploadResume()

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      const file = e.dataTransfer.files[0]
      if (file) upload.mutate(file)
    },
    [upload],
  )

  return (
    <div
      onDragOver={(e) => e.preventDefault()}
      onDrop={handleDrop}
      className="border-2 border-dashed rounded-lg p-8 text-center hover:border-primary/50 transition-colors"
    >
      <Upload className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
      <p className="text-sm text-muted-foreground mb-2">
        Drag and drop a PDF or DOCX file, or{' '}
        <label className="text-primary hover:underline cursor-pointer">
          browse
          <input
            type="file"
            accept=".pdf,.docx"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) upload.mutate(file)
            }}
            className="hidden"
          />
        </label>
      </p>
      {upload.isPending && <p className="text-sm text-primary">Uploading...</p>}
      {upload.isError && <p className="text-sm text-destructive">Upload failed.</p>}
    </div>
  )
}
