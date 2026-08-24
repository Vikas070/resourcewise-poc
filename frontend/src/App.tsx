import { useEffect, useRef, useState } from 'react'
import {
  AppBar,
  Box,
  Container,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  Toolbar,
  Typography,
  Chip,
} from '@mui/material'
import type { SelectChangeEvent } from '@mui/material'
import { useSnackbar } from 'notistack'
import { useCommodities, useCommodityHistory } from './hooks/useCommodities'
import { useTickRate } from './hooks/useTickRate'
import { PriceCard } from './components/PriceCard'
import { CommodityGrid } from './components/CommodityGrid'
import { TrendChart } from './components/TrendChart'

const ALERT_THRESHOLD_PCT = 1.5
const TICK_RATE_OPTIONS = [1, 2, 5, 10]

function App() {
  const { intervalSeconds, setIntervalSeconds } = useTickRate()
  const pollIntervalMs = intervalSeconds * 1000
  const { data: commodities, isLoading, isError } = useCommodities(pollIntervalMs)
  const [selected, setSelected] = useState<string | null>(null)
  const { data: history } = useCommodityHistory(selected, pollIntervalMs)
  const { enqueueSnackbar } = useSnackbar()
  const alertedRef = useRef<Set<string>>(new Set())

  useEffect(() => {
    if (!commodities) return
    for (const c of commodities) {
      const breached = Math.abs(c.changePct) >= ALERT_THRESHOLD_PCT
      if (breached && !alertedRef.current.has(c.symbol)) {
        alertedRef.current.add(c.symbol)
        enqueueSnackbar(`${c.name} moved ${c.changePct >= 0 ? '+' : ''}${c.changePct.toFixed(2)}%`, {
          variant: c.changePct >= 0 ? 'success' : 'error',
        })
      } else if (!breached && alertedRef.current.has(c.symbol)) {
        alertedRef.current.delete(c.symbol)
      }
    }
  }, [commodities, enqueueSnackbar])

  const selectedCommodity = commodities?.find((c) => c.symbol === selected) ?? null

  const handleTickRateChange = (event: SelectChangeEvent<number>) => {
    setIntervalSeconds(Number(event.target.value))
  }

  return (
    <Box sx={{ minHeight: '100%', backgroundColor: '#0b0f14' }}>
      <AppBar position="static" color="transparent" elevation={0} sx={{ borderBottom: '1px solid #1c2128' }}>
        <Toolbar>
          <Typography variant="h6" color="grey.100" sx={{ flexGrow: 1 }}>
            ResourceWise <Chip label="Commodity Desk" size="small" sx={{ ml: 1 }} color="primary" variant="outlined" />
          </Typography>
          <Typography variant="caption" color="grey.500" sx={{ mr: 1.5 }}>
            live
          </Typography>
          <FormControl size="small" sx={{ minWidth: 100 }}>
            <InputLabel id="tick-rate-label" sx={{ color: 'grey.500' }}>
              Tick rate
            </InputLabel>
            <Select
              labelId="tick-rate-label"
              label="Tick rate"
              value={intervalSeconds}
              onChange={handleTickRateChange}
              sx={{ color: 'grey.100' }}
            >
              {TICK_RATE_OPTIONS.map((seconds) => (
                <MenuItem key={seconds} value={seconds}>
                  {seconds}s
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Toolbar>
      </AppBar>

      <Container maxWidth="xl" sx={{ py: 3 }}>
        {isError && (
          <Typography color="error" sx={{ mb: 2 }}>
            Could not reach the market data API. Is the backend running on :8080?
          </Typography>
        )}

        <Grid container spacing={1.5} sx={{ mb: 3 }}>
          {(commodities ?? []).map((c) => (
            <Grid key={c.symbol} size={{ xs: 6, sm: 4, md: 3, lg: 2 }}>
              <PriceCard commodity={c} selected={c.symbol === selected} onSelect={setSelected} />
            </Grid>
          ))}
        </Grid>

        {isLoading ? (
          <Typography color="grey.500">Loading market data&hellip;</Typography>
        ) : (
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, md: 7 }}>
              <CommodityGrid rows={commodities ?? []} selected={selected} onSelect={setSelected} />
            </Grid>
            <Grid size={{ xs: 12, md: 5 }}>
              <TrendChart commodity={selectedCommodity} history={history} />
            </Grid>
          </Grid>
        )}
      </Container>
    </Box>
  )
}

export default App
