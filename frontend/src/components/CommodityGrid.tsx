import { DataGrid, type GridColDef } from '@mui/x-data-grid'
import { Box } from '@mui/material'
import type { CommoditySnapshot } from '../api/types'

interface Props {
  rows: CommoditySnapshot[]
  selected: string | null
  onSelect: (symbol: string) => void
}

const columns: GridColDef<CommoditySnapshot>[] = [
  { field: 'symbol', headerName: 'Symbol', width: 90 },
  { field: 'name', headerName: 'Commodity', flex: 1, minWidth: 160 },
  { field: 'unit', headerName: 'Unit', width: 110 },
  {
    field: 'price',
    headerName: 'Price',
    width: 110,
    align: 'right',
    headerAlign: 'right',
    valueFormatter: (value: number) => value.toFixed(2),
  },
  {
    field: 'change',
    headerName: 'Change',
    width: 110,
    align: 'right',
    headerAlign: 'right',
    cellClassName: (params) => (params.value >= 0 ? 'text-up' : 'text-down'),
    valueFormatter: (value: number) => (value >= 0 ? '+' : '') + value.toFixed(2),
  },
  {
    field: 'changePct',
    headerName: 'Change %',
    width: 110,
    align: 'right',
    headerAlign: 'right',
    cellClassName: (params) => (params.value >= 0 ? 'text-up' : 'text-down'),
    valueFormatter: (value: number) => (value >= 0 ? '+' : '') + value.toFixed(2) + '%',
  },
]

export function CommodityGrid({ rows, selected, onSelect }: Props) {
  return (
    <Box
      sx={{
        height: 420,
        width: '100%',
        '& .text-up': { color: '#3fb950' },
        '& .text-down': { color: '#f85149' },
        '& .MuiDataGrid-row.Mui-selected': { backgroundColor: 'rgba(88,166,255,0.15) !important' },
      }}
    >
      <DataGrid
        rows={rows}
        columns={columns}
        getRowId={(row) => row.symbol}
        density="compact"
        hideFooterSelectedRowCount
        disableColumnMenu
        rowSelectionModel={selected ? [selected] : []}
        onRowClick={(params) => onSelect(params.row.symbol)}
        initialState={{
          sorting: { sortModel: [{ field: 'symbol', sort: 'asc' }] },
        }}
      />
    </Box>
  )
}
