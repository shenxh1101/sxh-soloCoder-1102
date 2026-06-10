import { useState, useMemo, useRef } from 'react'
import { cn } from '@/lib/utils'

interface LineChartData {
  date: string
  value: number
  value2?: number
}

interface LineChartProps {
  data: LineChartData[]
  height?: number
  labels?: { line1?: string; line2?: string }
  colors?: { line1?: string; line2?: string }
}

export default function LineChart({
  data,
  height = 240,
  labels,
  colors,
}: LineChartProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [hoverIndex, setHoverIndex] = useState<number | null>(null)
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 })

  const line1Color = colors?.line1 || '#3b82f6'
  const line2Color = colors?.line2 || '#f97316'

  const padding = { top: 20, right: 20, bottom: 40, left: 50 }
  const chartHeight = height - padding.top - padding.bottom

  const { maxValue, minValue, step } = useMemo(() => {
    const allValues = data.flatMap((d) => [
      d.value,
      ...(d.value2 !== undefined ? [d.value2] : []),
    ])
    const max = Math.max(...allValues, 0)
    const min = Math.min(...allValues, 0)
    const range = max - min || 1
    const niceMax = Math.ceil(max / (range / 4)) * (range / 4) || 10
    const niceMin = Math.floor(min / (range / 4)) * (range / 4)
    const s = (niceMax - niceMin) / 4
    return { maxValue: niceMax, minValue: niceMin, step: s }
  }, [data])

  const width = containerRef.current?.clientWidth || 600
  const chartWidth = Math.max(width - padding.left - padding.right, 100)

  const yScale = (v: number) => {
    const range = maxValue - minValue || 1
    return padding.top + chartHeight - ((v - minValue) / range) * chartHeight
  }

  const xScale = (i: number) => {
    if (data.length <= 1) return padding.left + chartWidth / 2
    return padding.left + (i / (data.length - 1)) * chartWidth
  }

  const generateSmoothPath = (values: number[]) => {
    if (values.length === 0) return ''
    const points = values.map((v, i) => ({ x: xScale(i), y: yScale(v) }))
    if (points.length === 1) return `M ${points[0].x} ${points[0].y}`

    let path = `M ${points[0].x} ${points[0].y}`
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i - 1] || points[i]
      const p1 = points[i]
      const p2 = points[i + 1]
      const p3 = points[i + 2] || p2

      const cp1x = p1.x + (p2.x - p0.x) / 6
      const cp1y = p1.y + (p2.y - p0.y) / 6
      const cp2x = p2.x - (p3.x - p1.x) / 6
      const cp2y = p2.y - (p3.y - p1.y) / 6

      path += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`
    }
    return path
  }

  const line1Path = generateSmoothPath(data.map((d) => d.value))
  const line2Path = data.some((d) => d.value2 !== undefined)
    ? generateSmoothPath(data.map((d) => d.value2 ?? 0))
    : ''

  const area1Path =
    line1Path +
    ` L ${xScale(data.length - 1)} ${yScale(minValue)} L ${xScale(0)} ${yScale(minValue)} Z`

  const area2Path = line2Path
    ? line2Path +
      ` L ${xScale(data.length - 1)} ${yScale(minValue)} L ${xScale(0)} ${yScale(minValue)} Z`
    : ''

  const hasLine2 = line2Path !== ''

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - rect.left
    const relativeX = x - padding.left
    if (relativeX < 0 || relativeX > chartWidth || data.length === 0) {
      setHoverIndex(null)
      return
    }
    const ratio = relativeX / chartWidth
    const index = Math.round(ratio * (data.length - 1))
    setHoverIndex(index)
    setTooltipPos({ x: xScale(index), y: 0 })
  }

  const handleMouseLeave = () => setHoverIndex(null)

  const gridLines = []
  for (let i = 0; i <= 4; i++) {
    const yVal = minValue + step * i
    const y = yScale(yVal)
    gridLines.push(
      <g key={`grid-${i}`}>
        <line
          x1={padding.left}
          y1={y}
          x2={width - padding.right}
          y2={y}
          stroke="#e5e7eb"
          strokeDasharray="4 4"
        />
        <text
          x={padding.left - 10}
          y={y + 4}
          textAnchor="end"
          className="fill-gray-500 text-xs"
        >
          {Number.isInteger(yVal) ? yVal : yVal.toFixed(1)}
        </text>
      </g>
    )
  }

  const xLabels = data.map((d, i) => {
    const step = Math.ceil(data.length / 8) || 1
    if (i % step !== 0 && i !== data.length - 1) return null
    return (
      <text
        key={`x-${i}`}
        x={xScale(i)}
        y={height - padding.bottom + 20}
        textAnchor="middle"
        className="fill-gray-500 text-xs"
      >
        {d.date}
      </text>
    )
  })

  const gradientId1 = `line-chart-gradient-1-${Math.random().toString(36).slice(2, 9)}`
  const gradientId2 = `line-chart-gradient-2-${Math.random().toString(36).slice(2, 9)}`

  return (
    <div ref={containerRef} className="w-full">
      <svg
        width="100%"
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="cursor-crosshair"
      >
        <defs>
          <linearGradient id={gradientId1} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={line1Color} stopOpacity="0.3" />
            <stop offset="100%" stopColor={line1Color} stopOpacity="0" />
          </linearGradient>
          <linearGradient id={gradientId2} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={line2Color} stopOpacity="0.3" />
            <stop offset="100%" stopColor={line2Color} stopOpacity="0" />
          </linearGradient>
        </defs>

        {gridLines}

        {hasLine2 && <path d={area2Path} fill={`url(#${gradientId2})`} />}
        <path d={area1Path} fill={`url(#${gradientId1})`} />

        {hasLine2 && (
          <path
            d={line2Path}
            fill="none"
            stroke={line2Color}
            strokeWidth={2.5}
            strokeLinecap="round"
          />
        )}
        <path
          d={line1Path}
          fill="none"
          stroke={line1Color}
          strokeWidth={2.5}
          strokeLinecap="round"
        />

        {data.map((d, i) => (
          <g key={`points-${i}`}>
            <circle
              cx={xScale(i)}
              cy={yScale(d.value)}
              r={hoverIndex === i ? 5 : 3.5}
              fill="white"
              stroke={line1Color}
              strokeWidth={2}
              className="transition-all duration-150"
            />
            {hasLine2 && d.value2 !== undefined && (
              <circle
                cx={xScale(i)}
                cy={yScale(d.value2)}
                r={hoverIndex === i ? 5 : 3.5}
                fill="white"
                stroke={line2Color}
                strokeWidth={2}
                className="transition-all duration-150"
              />
            )}
          </g>
        ))}

        {hoverIndex !== null && (
          <line
            x1={xScale(hoverIndex)}
            y1={padding.top}
            x2={xScale(hoverIndex)}
            y2={height - padding.bottom}
            stroke="#9ca3af"
            strokeDasharray="4 4"
          />
        )}

        {xLabels}
      </svg>

      {hoverIndex !== null && data[hoverIndex] && (
        <div
          className={cn(
            'absolute pointer-events-none bg-white border border-gray-200 rounded-lg shadow-lg px-3 py-2 text-xs z-10',
            'animate-fade-in'
          )}
          style={{
            left: Math.min(
              Math.max(tooltipPos.x + 12, 0),
              width - 140
            ),
            top: padding.top,
            position: 'relative' as const,
            marginTop: -height + padding.top + 10,
            marginLeft: Math.min(
              Math.max(tooltipPos.x + 12, 0),
              width - 140
            ),
          }}
        >
          <div className="font-medium text-gray-900 mb-1">
            {data[hoverIndex].date}
          </div>
          <div className="flex items-center gap-2">
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: line1Color }}
            />
            <span className="text-gray-600">
              {labels?.line1 || '数值1'}:{' '}
              <span className="font-semibold text-gray-900">
                {data[hoverIndex].value}
              </span>
            </span>
          </div>
          {hasLine2 && data[hoverIndex].value2 !== undefined && (
            <div className="flex items-center gap-2 mt-1">
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: line2Color }}
              />
              <span className="text-gray-600">
                {labels?.line2 || '数值2'}:{' '}
                <span className="font-semibold text-gray-900">
                  {data[hoverIndex].value2}
                </span>
              </span>
            </div>
          )}
        </div>
      )}

      {(labels?.line1 || labels?.line2 || hasLine2) && (
        <div className="flex items-center justify-center gap-6 mt-2">
          {(labels?.line1 || true) && (
            <div className="flex items-center gap-2 text-xs text-gray-600">
              <span
                className="w-3 h-3 rounded-sm"
                style={{ backgroundColor: line1Color }}
              />
              {labels?.line1 || '数值1'}
            </div>
          )}
          {hasLine2 && (
            <div className="flex items-center gap-2 text-xs text-gray-600">
              <span
                className="w-3 h-3 rounded-sm"
                style={{ backgroundColor: line2Color }}
              />
              {labels?.line2 || '数值2'}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
