import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Tooltip, Legend, Filler,
} from 'chart.js';

let registered = false;
export function registerCharts() {
  if (registered) return;
  registered = true;
  ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Tooltip, Legend, Filler);
  ChartJS.defaults.font.family = "'Manrope Variable', 'Manrope', system-ui, sans-serif";
  ChartJS.defaults.font.size = 11.5;
  ChartJS.defaults.color = '#68796e';
  ChartJS.defaults.borderColor = '#e8f3eb';
}

export const chartPalette = {
  green: '#286b4b',
  greenMid: '#3c8c67',
  greenSoft: '#a8d5b5',
  greenPale: '#dcefe2',
  danger: '#b0463c',
  info: '#2f6070',
  warning: '#c08a2e',
  ink: '#26352d',
  grid: '#e8f3eb',
  muted: '#68796e',
};

export const baseTooltip = {
  backgroundColor: '#26352d',
  titleColor: '#ffffff',
  bodyColor: '#e8f3eb',
  padding: 10,
  cornerRadius: 10,
  displayColors: false,
  titleFont: { weight: '700', size: 12 },
  bodyFont: { size: 12 },
};

export const baseScales = {
  x: {
    grid: { display: false },
    border: { display: false },
    ticks: { maxRotation: 0, autoSkipPadding: 14, color: '#68796e', font: { size: 11 } },
  },
  y: {
    beginAtZero: true,
    grid: { color: '#e8f3eb' },
    border: { display: false },
    ticks: { precision: 0, color: '#68796e', font: { size: 11 } },
    suggestedMax: 4,
  },
};
