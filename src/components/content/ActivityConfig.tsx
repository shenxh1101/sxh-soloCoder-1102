import { useState, useEffect } from 'react'
import { Users, Calendar } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ActivityConfigProps {
  signupLimit?: number
  signupDeadline?: string
  onSignupLimitChange?: (limit: number) => void
  onSignupDeadlineChange?: (deadline: string) => void
}

const toLocalDateTime = (iso?: string): string => {
  if (!iso) return ''
  try {
    const date = new Date(iso)
    const pad = (n: number) => n.toString().padStart(2, '0')
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
  } catch {
    return ''
  }
}

export default function ActivityConfig({
  signupLimit = 0,
  signupDeadline = '',
  onSignupLimitChange,
  onSignupDeadlineChange,
}: ActivityConfigProps) {
  const [unlimited, setUnlimited] = useState(signupLimit === 0)
  const [limit, setLimit] = useState(signupLimit === 0 ? 100 : signupLimit)
  const [deadline, setDeadline] = useState(toLocalDateTime(signupDeadline))

  useEffect(() => {
    setUnlimited(signupLimit === 0)
    setLimit(signupLimit === 0 ? 100 : signupLimit)
  }, [signupLimit])

  useEffect(() => {
    setDeadline(toLocalDateTime(signupDeadline))
  }, [signupDeadline])

  const handleUnlimitedChange = (checked: boolean) => {
    setUnlimited(checked)
    if (checked) {
      onSignupLimitChange?.(0)
    } else {
      onSignupLimitChange?.(limit)
    }
  }

  const handleLimitChange = (val: string) => {
    const num = parseInt(val, 10)
    const safeNum = isNaN(num) ? 1 : Math.max(1, num)
    setLimit(safeNum)
    if (!unlimited) {
      onSignupLimitChange?.(safeNum)
    }
  }

  const handleDeadlineChange = (val: string) => {
    setDeadline(val)
    if (val) {
      const iso = new Date(val).toISOString()
      onSignupDeadlineChange?.(iso)
    } else {
      onSignupDeadlineChange?.('')
    }
  }

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-card">
      <h3 className="text-base font-semibold text-gray-900 mb-5 flex items-center gap-2">
        <span className="w-1 h-5 bg-primary-500 rounded-full" />
        活动报名设置
      </h3>

      <div className="space-y-6">
        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
            <Users size={16} className="text-gray-500" />
            报名人数上限
          </label>

          <div className="flex items-center gap-4">
            <div className="flex-1">
              <input
                type="number"
                min={1}
                value={limit}
                onChange={(e) => handleLimitChange(e.target.value)}
                disabled={unlimited}
                className={cn(
                  'w-full px-3 py-2 border rounded-lg text-sm transition-all duration-200',
                  'focus:outline-none focus:ring-2 focus:ring-primary-500/20',
                  unlimited
                    ? 'bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed'
                    : 'bg-white border-gray-300 focus:border-primary-500'
                )}
                placeholder="请输入人数上限"
              />
            </div>

            <label className="flex items-center gap-2 cursor-pointer select-none whitespace-nowrap">
              <span className="relative inline-flex items-center">
                <input
                  type="checkbox"
                  checked={unlimited}
                  onChange={(e) => handleUnlimitedChange(e.target.checked)}
                  className="sr-only peer"
                />
                <span
                  className={cn(
                    'w-11 h-6 rounded-full transition-colors duration-200',
                    unlimited ? 'bg-primary-500' : 'bg-gray-300'
                  )}
                />
                <span
                  className={cn(
                    'absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform duration-200',
                    unlimited && 'translate-x-5'
                  )}
                />
              </span>
              <span
                className={cn(
                  'text-sm font-medium transition-colors',
                  unlimited ? 'text-primary-600' : 'text-gray-600'
                )}
              >
                无限制
              </span>
            </label>
          </div>

          <p className="mt-2 text-xs text-gray-500">
            {unlimited
              ? '当前设置为无限制报名，所有用户均可报名参加活动。'
              : `当前设置最多 ${limit} 人报名，名额报满后将自动关闭报名通道。`}
          </p>
        </div>

        <div className="pt-4 border-t border-gray-100">
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
            <Calendar size={16} className="text-gray-500" />
            报名截止时间
          </label>

          <input
            type="datetime-local"
            value={deadline}
            onChange={(e) => handleDeadlineChange(e.target.value)}
            className={cn(
              'w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white transition-all duration-200',
              'focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20'
            )}
          />

          <p className="mt-2 text-xs text-gray-500">
            {deadline
              ? `报名通道将于 ${new Date(deadline).toLocaleString('zh-CN')} 关闭，逾期用户将无法报名。`
              : '请设置报名截止时间，留空则表示长期开放报名。'}
          </p>
        </div>
      </div>
    </div>
  )
}
