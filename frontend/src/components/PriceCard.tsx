import { Card, CardActionArea, Stack, Typography } from '@mui/material'
import ArrowDropUpIcon from '@mui/icons-material/ArrowDropUp'
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown'
import type { CommoditySnapshot } from '../api/types'

interface Props {
  commodity: CommoditySnapshot
  selected: boolean
  onSelect: (symbol: string) => void
}

export function PriceCard({ commodity, selected, onSelect }: Props) {
  const isUp = commodity.change >= 0
  const color = isUp ? '#3fb950' : '#f85149'

  return (
    <Card
      variant="outlined"
      sx={{
        borderColor: selected ? '#58a6ff' : 'rgba(255,255,255,0.1)',
        backgroundColor: '#111820',
      }}
    >
      <CardActionArea onClick={() => onSelect(commodity.symbol)} sx={{ p: 1.5 }}>
        <Stack spacing={0.5}>
          <Stack direction="row" justifyContent="space-between" alignItems="baseline">
            <Typography variant="subtitle2" color="grey.400">
              {commodity.symbol}
            </Typography>
            <Typography variant="caption" color="grey.600">
              {commodity.unit}
            </Typography>
          </Stack>
          <Typography variant="body2" color="grey.300" noWrap>
            {commodity.name}
          </Typography>
          <Stack direction="row" alignItems="center" spacing={0.5}>
            <Typography variant="h6" color="grey.100">
              {commodity.price.toFixed(2)}
            </Typography>
            <Stack direction="row" alignItems="center" sx={{ color }}>
              {isUp ? <ArrowDropUpIcon fontSize="small" /> : <ArrowDropDownIcon fontSize="small" />}
              <Typography variant="body2" sx={{ color }}>
                {commodity.changePct.toFixed(2)}%
              </Typography>
            </Stack>
          </Stack>
        </Stack>
      </CardActionArea>
    </Card>
  )
}
