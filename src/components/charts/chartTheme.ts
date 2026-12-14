export const chartColors = {
  occupancy: '#2a948c',
  male: '#2a7f8c',
  female: '#e0779b',
  grid: '#e9edf0',
  axis: '#8a949e',
  live: '#d92d20',
} as const

export const axisTick = { fill: chartColors.axis, fontSize: 12 }

/** Hourly ticks every `stepHours` between two instants (aligned to the hour). */
export function hourTicks(fromUtc: number, toUtc: number, stepHours: number): number[] {
  const hour = 3_600_000
  const start = Math.ceil(fromUtc / hour) * hour
  const ticks: number[] = []
  for (let t = start; t <= toUtc; t += hour * stepHours) ticks.push(t)
  return ticks
}
