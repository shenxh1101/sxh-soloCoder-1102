import { useMemo, useRef } from 'react'

interface BarChartData {
  label: string
  value: number
  color?: string
}

interface BarChartProps {
  data: BarChartData[]
  height?: number
}

export default function BarChart({ data, height = 240 }: BarChartProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  const padding = { top: 30, right: 20, bottom: 40, left: 50 }
  const chartHeight = height - padding.top - padding.bottom

  const { maxValue, step } = useMemo(() => {
    const max = Math.max(...data.map((d) => d.value), 0)
    if (max === 0) return { maxValue: 10, step: 2.5 }
    const niceMax = Math.ceil(max / (max / 4)) * (max / 4) || max + 1
    const s = niceMax / 4
    return { maxValue: niceMax, step: s }
  }, [data])

  const width = containerRef.current?.clientWidth || 600
  const chartWidth = Math.max(width - padding.left - padding.right, 100)

  const barGap = 12
  const barWidth =
    data.length > 0
      ? Math.max((chartWidth - barGap * (data.length + 1)) / data.length, 8)
      : 0

  const yScale = (v: number) => {
    return padding.top + chartHeight - (v / maxValue) * chartHeight
  }

  const xScale = (i: number) => {
    return padding.left + barGap + i * (barWidth + barGap)
  }

  const gridLines = []
  for (let i = 0; i <= 4; i++) {
    const yVal = step * i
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

  const gradientIds = useMemo(
    () =>
      data.map(
        () =>
          `bar-chart-gradient-${Math.random().toString(36).slice(2, 9)}`
      ),
    [data.length]
  )

  return (
    <div ref={containerRef} className="w-full">
      <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`}>
        <defs>
          {data.map((d, i) => {
            const color = d.color || '#3b82f6'
            return (
              <linearGradient
                key={`grad-${i}`}
                id={gradientIds[i]}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="0%" stopColor={color} stopOpacity="0.9" />
                <stop offset="100%" stopColor={color} stopOpacity="0.5" />
              </linearGradient>
            )
          })}
        </defs>

        {gridLines}

        {data.map((d, i) => {
          const x = xScale(i)
          const y = yScale(d.value)
          const barHeight = padding.top + chartHeight - y
          const radius = Math.min(6, barWidth / 2, barHeight / 2)

          return (
            <g key={`bar-${i}`}>
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={barHeight}
                rx={radius}
                ry={radius}
                fill={`url(#${gradientIds[i]})`}
                className="transition-all duration-200 hover:opacity-80"
              />
              <text
                x={x + barWidth / 2}
                y={y - 8}
                textAnchor="middle"
                className="fill-gray-700 text-xs font-medium"
              >
                {Number.isInteger(d.value) ? d.value : d.value.toFixed(1)}
              </text>
              <text
                x={x + barWidth / 2}
                y={height - padding.bottom + 20}
                textAnchor="middle"
                className="fill-gray-500 text-xs"
              >
                {d.label}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}
