import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'
import ConfigError from './pages/ConfigError'
import { configError } from './config/env'

createRoot(document.getElementById('root')!).render(
  <StrictMode>{configError ? <ConfigError message={configError} /> : <App />}</StrictMode>,
)
