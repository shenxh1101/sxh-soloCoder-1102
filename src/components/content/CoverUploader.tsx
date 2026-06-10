import { useState, useRef, useCallback } from 'react'
import { Upload, X, Image as ImageIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

interface CoverUploaderProps {
  value?: string
  onChange?: (url: string) => void
  aspect?: string
  maxSizeMB?: number
}

export default function CoverUploader({
  value = '',
  onChange,
  aspect = '16/9',
  maxSizeMB = 5,
}: CoverUploaderProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [error, setError] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFile = useCallback(
    (file: File) => {
      setError('')

      if (!file.type.startsWith('image/')) {
        setError('请上传图片文件')
        return
      }

      if (file.size > maxSizeMB * 1024 * 1024) {
        setError(`图片大小不能超过 ${maxSizeMB}MB`)
        return
      }

      const reader = new FileReader()
      reader.onload = (e) => {
        const result = e.target?.result as string
        onChange?.(result)
      }
      reader.onerror = () => {
        setError('图片读取失败')
      }
      reader.readAsDataURL(file)
    },
    [maxSizeMB, onChange]
  )

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault()
      e.stopPropagation()
      setIsDragging(false)

      const files = e.dataTransfer.files
      if (files.length > 0) {
        handleFile(files[0])
      }
    },
    [handleFile]
  )

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
  }, [])

  const handleClick = () => {
    fileInputRef.current?.click()
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files.length > 0) {
      handleFile(files[0])
    }
    e.target.value = ''
  }

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation()
    onChange?.('')
    setError('')
  }

  return (
    <div className="w-full">
      <div
        className={cn(
          'relative w-full overflow-hidden rounded-lg border-2 border-dashed transition-all duration-200 cursor-pointer',
          isDragging
            ? 'border-primary-500 bg-primary-50'
            : value
              ? 'border-gray-200 hover:border-primary-400'
              : 'border-gray-300 hover:border-primary-400 hover:bg-gray-50',
          error && 'border-danger-500 bg-danger-50'
        )}
        style={{ aspectRatio: aspect }}
        onClick={handleClick}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleInputChange}
        />

        {value ? (
          <>
            <img
              src={value}
              alt="封面预览"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-black/0 hover:bg-black/30 transition-all duration-200 flex items-center justify-center opacity-0 hover:opacity-100">
              <span className="text-white text-sm font-medium flex items-center gap-2">
                <Upload size={18} />
                重新上传
              </span>
            </div>
            <button
              type="button"
              onClick={handleRemove}
              className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/50 hover:bg-black/70 text-white flex items-center justify-center transition-colors"
            >
              <X size={16} />
            </button>
          </>
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6">
            <div
              className={cn(
                'w-14 h-14 rounded-full flex items-center justify-center mb-3 transition-colors',
                isDragging
                  ? 'bg-primary-100 text-primary-600'
                  : 'bg-gray-100 text-gray-500'
              )}
            >
              {isDragging ? <Upload size={28} /> : <ImageIcon size={28} />}
            </div>
            <p className="text-sm font-medium text-gray-700 mb-1">
              {isDragging ? '松开鼠标上传' : '点击或拖拽上传封面'}
            </p>
            <p className="text-xs text-gray-500">
              支持 JPG、PNG、GIF 格式，最大 {maxSizeMB}MB，比例 {aspect}
            </p>
          </div>
        )}
      </div>

      {error && <p className="mt-2 text-sm text-danger-600">{error}</p>}
    </div>
  )
}
