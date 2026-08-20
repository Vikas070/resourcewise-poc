import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Box, Typography } from '@mui/material'
import dayjs from 'dayjs'
import type { CommoditySnapshot, HistoryPoint } from '../api/types'

interface Props {
  commodity: CommoditySnapshot | null
  history: HistoryPoint[] | undefined
}

export function TrendChart({ commodity, history }: Props) {
  if (!commodity) {
    return (
      <Box sx={{ height: 420, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Typography color="grey.500">Select a commodity to see its live trend</Typography>
      </Box>
    )
  }

  const isUp = commodity.change >= 0
  const color = isUp ? '#3fb950' : '#f85149'
  const data = (history ?? []).map((p) => ({ ...p, label: dayjs(p.t * 1000).format('HH:mm:ss') }))

  return (
    <Box sx={{ height: 420 }}>
      <Typography variant="subtitle1" color="grey.200" sx={{ mb: 1 }}>
        {commodity.name} ({commodity.symbol}) &mdash; {commodity.unit}
      </Typography>
      <ResponsiveContainer width="100%" height="90%">
        <LineChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
          <XAxis dataKey="label" stroke="#4b5563" fontSize={11} minTickGap={30} />
          <YAxis stroke="#4b5563" fontSize={11} domain={['auto', 'auto']} width={70} />
          <Tooltip
            contentStyle={{ backgroundColor: '#111820', border: '1px solid #2d333b' }}
            labelStyle={{ color: '#9ca3af' }}
            formatter={(value) => Number(value).toFixed(3)}
          />
          <Line type="monotone" dataKey="price" stroke={color} strokeWidth={2} dot={false} isAnimationActive={false} />
        </LineChart>
      </ResponsiveContainer>
    </Box>
  )
}
