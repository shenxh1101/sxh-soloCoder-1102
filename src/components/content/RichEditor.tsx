import { useState, useRef, useEffect } from 'react'
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Link,
  Image,
  Eraser,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface RichEditorProps {
  value?: string
  onChange?: (html: string) => void
  placeholder?: string
  minHeight?: number
}

interface ToolbarButton {
  icon: React.ReactNode
  command: string
  value?: string
  title: string
  onClick?: () => void
}

export default function RichEditor({
  value = '',
  onChange,
  placeholder = '请输入内容...',
  minHeight = 320,
}: RichEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null)
  const [isLinkModalOpen, setIsLinkModalOpen] = useState(false)
  const [isImageModalOpen, setIsImageModalOpen] = useState(false)
  const [linkUrl, setLinkUrl] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [isFocused, setIsFocused] = useState(false)

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value
    }
  }, [value])

  const execCommand = (command: string, val?: string) => {
    document.execCommand(command, false, val)
    editorRef.current?.focus()
    handleInput()
  }

  const handleInput = () => {
    if (editorRef.current && onChange) {
      onChange(editorRef.current.innerHTML)
    }
  }

  const insertLink = () => {
    if (linkUrl) {
      execCommand('createLink', linkUrl)
    }
    setLinkUrl('')
    setIsLinkModalOpen(false)
  }

  const insertImage = () => {
    if (imageUrl) {
      execCommand('insertImage', imageUrl)
    }
    setImageUrl('')
    setIsImageModalOpen(false)
  }

  const toolbarButtons: ToolbarButton[] = [
    { icon: <Bold size={16} />, command: 'bold', title: '加粗' },
    { icon: <Italic size={16} />, command: 'italic', title: '斜体' },
    { icon: <Underline size={16} />, command: 'underline', title: '下划线' },
    { icon: <Strikethrough size={16} />, command: 'strikeThrough', title: '删除线' },
    { icon: <Heading1 size={16} />, command: 'formatBlock', value: 'h1', title: 'H1' },
    { icon: <Heading2 size={16} />, command: 'formatBlock', value: 'h2', title: 'H2' },
    { icon: <Heading3 size={16} />, command: 'formatBlock', value: 'h3', title: 'H3' },
    { icon: <List size={16} />, command: 'insertUnorderedList', title: '无序列表' },
    { icon: <ListOrdered size={16} />, command: 'insertOrderedList', title: '有序列表' },
    { icon: <Quote size={16} />, command: 'formatBlock', value: 'blockquote', title: '引用' },
    {
      icon: <Link size={16} />,
      command: 'createLink',
      title: '链接',
      onClick: () => setIsLinkModalOpen(true),
    },
    {
      icon: <Image size={16} />,
      command: 'insertImage',
      title: '图片',
      onClick: () => setIsImageModalOpen(true),
    },
    { icon: <Eraser size={16} />, command: 'removeFormat', title: '清除格式' },
  ]

  const handleButtonClick = (btn: ToolbarButton) => {
    if (btn.onClick) {
      btn.onClick()
    } else {
      execCommand(btn.command, btn.value)
    }
  }

  return (
    <div
      className={cn(
        'border rounded-lg overflow-hidden bg-white transition-all duration-200',
        isFocused ? 'border-primary-500 ring-2 ring-primary-500/20' : 'border-gray-200'
      )}
    >
      <div className="flex flex-wrap items-center gap-1 p-2 border-b border-gray-100 bg-gray-50">
        {toolbarButtons.map((btn, index) => {
          const isSeparator = index === 3 || index === 6 || index === 9 || index === 11
          return (
            <div key={index} className="flex items-center">
              <button
                type="button"
                onClick={() => handleButtonClick(btn)}
                title={btn.title}
                className="p-2 rounded hover:bg-gray-200 hover:text-gray-900 text-gray-600 transition-colors"
              >
                {btn.icon}
              </button>
              {isSeparator && (
                <span className="mx-1 w-px h-5 bg-gray-300" />
              )}
            </div>
          )
        })}
      </div>

      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        onInput={handleInput}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        className={cn(
          'editor-content outline-none px-4 py-3',
          'prose prose-sm max-w-none'
        )}
        style={{ minHeight: `${minHeight}px` }}
        data-placeholder={placeholder}
      />

      {isLinkModalOpen && (
        <div
          className="fixed inset-0 bg-black/30 flex items-center justify-center z-50"
          onClick={() => setIsLinkModalOpen(false)}
        >
          <div
            className="bg-white rounded-lg shadow-xl p-4 w-80 animate-fade-in"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-medium text-gray-900 mb-3">插入链接</h3>
            <input
              type="url"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              placeholder="请输入链接地址..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 mb-4"
              autoFocus
              onKeyDown={(e) => e.key === 'Enter' && insertLink()}
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsLinkModalOpen(false)}
                className="px-4 py-1.5 text-sm rounded-md border border-gray-300 text-gray-700 hover:bg-gray-50"
              >
                取消
              </button>
              <button
                type="button"
                onClick={insertLink}
                className="px-4 py-1.5 text-sm rounded-md bg-primary-500 text-white hover:bg-primary-600"
              >
                确定
              </button>
            </div>
          </div>
        </div>
      )}

      {isImageModalOpen && (
        <div
          className="fixed inset-0 bg-black/30 flex items-center justify-center z-50"
          onClick={() => setIsImageModalOpen(false)}
        >
          <div
            className="bg-white rounded-lg shadow-xl p-4 w-80 animate-fade-in"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-medium text-gray-900 mb-3">插入图片</h3>
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="请输入图片URL..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 mb-4"
              autoFocus
              onKeyDown={(e) => e.key === 'Enter' && insertImage()}
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsImageModalOpen(false)}
                className="px-4 py-1.5 text-sm rounded-md border border-gray-300 text-gray-700 hover:bg-gray-50"
              >
                取消
              </button>
              <button
                type="button"
                onClick={insertImage}
                className="px-4 py-1.5 text-sm rounded-md bg-primary-500 text-white hover:bg-primary-600"
              >
                确定
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .editor-content:empty:before {
          content: attr(data-placeholder);
          color: #9ca3af;
          pointer-events: none;
        }
        .editor-content h1 {
          font-size: 1.875rem;
          font-weight: 700;
          margin: 0.5rem 0;
          color: #111827;
        }
        .editor-content h2 {
          font-size: 1.5rem;
          font-weight: 600;
          margin: 0.5rem 0;
          color: #111827;
        }
        .editor-content h3 {
          font-size: 1.25rem;
          font-weight: 600;
          margin: 0.5rem 0;
          color: #111827;
        }
        .editor-content p {
          margin: 0.5rem 0;
          line-height: 1.6;
        }
        .editor-content ul {
          list-style-type: disc;
          padding-left: 1.5rem;
          margin: 0.5rem 0;
        }
        .editor-content ol {
          list-style-type: decimal;
          padding-left: 1.5rem;
          margin: 0.5rem 0;
        }
        .editor-content blockquote {
          border-left: 4px solid #e5e7eb;
          padding-left: 1rem;
          margin: 0.5rem 0;
          color: #6b7280;
          font-style: italic;
        }
        .editor-content a {
          color: #3b82f6;
          text-decoration: underline;
        }
        .editor-content img {
          max-width: 100%;
          height: auto;
          border-radius: 0.5rem;
          margin: 0.5rem 0;
        }
        .editor-content ul li,
        .editor-content ol li {
          margin: 0.25rem 0;
        }
      `}</style>
    </div>
  )
}
