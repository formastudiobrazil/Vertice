import { Chart, CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Filler, Tooltip, Legend } from 'chart.js'

Chart.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Filler, Tooltip, Legend)
Chart.defaults.font.family = 'Poppins, sans-serif'

export const axis = (dark) => ({
  ticks: { color: dark ? '#A39A91' : '#7A7470', font: { size: 11 } },
  grid: { color: dark ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.05)' },
  border: { display: false },
})
