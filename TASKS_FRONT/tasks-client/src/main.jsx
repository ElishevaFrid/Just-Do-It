import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material'
import './index.css'
import App from './App.jsx'
import { store } from './store/store'
import { PRIMARY_COLOR, BACKGROUND_COLOR } from './components/layout/layoutConstants'

const theme = createTheme({
  direction: 'rtl',
  palette: {
    mode: 'light',
    primary: {
      main: PRIMARY_COLOR,
    },
    background: {
      default: BACKGROUND_COLOR,
      paper: '#ffffff',
    },
    text: {
      primary: '#172033',
      secondary: '#64748B',
    },
  },
  typography: {
    fontFamily: "'Segoe UI', 'Roboto', sans-serif",
    button: {
      textTransform: 'none',
    },
  },
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Provider store={store}>
        <App />
      </Provider>
    </ThemeProvider>
  </StrictMode>,
)
