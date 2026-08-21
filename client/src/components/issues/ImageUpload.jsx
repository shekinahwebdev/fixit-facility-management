import { useRef, useState } from 'react'
import { ImagePlus, X } from 'lucide-react'
import { isValidImage } from '@/services/storageService'

export function ImageUpload({ previewUrl, onChange, error }) {
  const inputRef = useRef(null)
  const [dragOver, setDragOver] = useState(false)

  function handleFile(file) {
    if (!file) return
    if (!isValidImage(file)) {
      onChange(null, 'Please upload a JPG, PNG, or WEBP image under 5MB.')
      return
    }
    onChange(file, null)
  }

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />

      {previewUrl ? (
        <div className="relative aspect-video w-full overflow-hidden border border-line bg-ink-2">
          <img src={previewUrl} alt="Upload preview" className="h-full w-full object-cover" />
          <button
            type="button"
            onClick={() => onChange(null, null)}
            aria-label="Remove image"
            className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center bg-ink/80 text-paper hover:bg-status-open"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault()
            setDragOver(true)
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault()
            setDragOver(false)
            handleFile(e.dataTransfer.files?.[0])
          }}
          className={`flex aspect-video w-full flex-col items-center justify-center gap-3 border border-dashed transition-colors ${
            dragOver ? 'border-paper bg-ink-3' : 'border-line bg-ink-2 hover:border-paper/50'
          }`}
        >
          <ImagePlus className="h-6 w-6 text-paper/40" strokeWidth={1.5} />
          <span className="text-xs font-semibold uppercase tracking-widest text-paper/50">
            Click or drag an image here
          </span>
          <span className="text-[11px] text-paper/30">JPG, PNG, or WEBP up to 5MB — optional</span>
        </button>
      )}
      {error && <p className="mt-2 text-xs text-status-open" role="alert">{error}</p>}
    </div>
  )
}
