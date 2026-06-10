import { useState, useMemo } from 'react'

interface PieChartData {
  label: string
  value: number
  color: string
}

interface PieChartProps {
  data: PieChartData[]
  size?: number
  donut?: boolean
}

export default function PieChart({
  data,
  size = 240,
  donut = true,
}: PieChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)

  const total = useMemo(
    () => data.reduce((sum, d) => sum + d.value, 0),
    [data]
  )

  const center = size / 2
  const radius = size / 2 - 10
  const innerRadius = donut ? radius * 0.55 : 0

  const polarToCartesian = (cx: number, cy: number, r: number, angleDeg: number) => {
    const angleRad = ((angleDeg - 90) * Math.PI) / 180
    return {
      x: cx + r * Math.cos(angleRad),
      y: cy + r * Math.sin(angleRad),
    }
  }

  const createArcPath = (
    startAngle: number,
    endAngle: number,
    outerR: number,
    innerR: number
  ) => {
    const outerStart = polarToCartesian(center, center, outerR, startAngle)
    const outerEnd = polarToCartesian(center, center, outerR, endAngle)
    const largeArcFlag = endAngle - startAngle > 180 ? 1 : 0

    if (innerR === 0) {
      return `M ${center} ${center} L ${outerStart.x} ${outerStart.y} A ${outerR} ${outerR} 0 ${largeArcFlag} 1 ${outerEnd.x} ${outerEnd.y} Z`
    }

    const innerStart = polarToCartesian(center, center, innerR, endAngle)
    const innerEnd = polarToCartesian(center, center, innerR, startAngle)

    return `
      M ${outerStart.x} ${outerStart.y}
      A ${outerR} ${outerR} 0 ${largeArcFlag} 1 ${outerEnd.x} ${outerEnd.y}
      L ${innerStart.x} ${innerStart.y}
      A ${innerR} ${innerR} 0 ${largeArcFlag} 0 ${innerEnd.x} ${innerEnd.y}
      Z
    `
  }

  let currentAngle = 0
  const segments = data.map((d, i) => {
    const angle = (d.value / total) * 360
    const startAngle = currentAngle
    const endAngle = currentAngle + angle
    currentAngle = endAngle

    const isHovered = hoveredIndex === i
    const scale = isHovered ? 1.05 : 1
    const outerR = radius * scale
    const innerR = innerRadius * scale

    return {
      ...d,
      startAngle,
      endAngle,
      path: createArcPath(startAngle, endAngle, outerR, innerR),
      percentage: ((d.value / total) * 100).toFixed(1),
      index: i,
    }
  })

  return (
    <div className="flex items-center gap-6 flex-wrap justify-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          {segments.map((seg) => (
            <path
              key={`seg-${seg.index}`}
              d={seg.path}
              fill={seg.color}
              stroke="white"
              strokeWidth={2}
              className="cursor-pointer transition-all duration-200"
              style={{
                transformOrigin: `${center}px ${center}px`,
              }}
              onMouseEnter={() => setHoveredIndex(seg.index)}
              onMouseLeave={() => setHoveredIndex(null)}
            />
          ))}
        </svg>
        {donut && (
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-3xl font-bold text-gray-900">
              {total.toLocaleString()}
            </span>
            <span className="text-xs text-gray-500 mt-1">总数</span>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-2 min-w-[180px]">
        {segments.map((seg) => (
          <div
            key={`legend-${seg.index}`}
            className={
              'flex items-center gap-3 px-3 py-2 rounded-md cursor-pointer transition-all duration-200 ' +
              (hoveredIndex === seg.index
                ? 'bg-gray-50 shadow-sm scale-[1.02]'
                : 'hover:bg-gray-50')
            }
            onMouseEnter={() => setHoveredIndex(seg.index)}
            onMouseLeave={() => setHoveredIndex(null)}
          >
            <span
              className="w-3 h-3 rounded-sm flex-shrink-0"
              style={{ backgroundColor: seg.color }}
            />
            <span className="text-sm text-gray-700 flex-1 truncate">
              {seg.label}
            </span>
            <span className="text-sm font-semibold text-gray-900">
              {seg.percentage}%
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
