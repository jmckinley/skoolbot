import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

// Detect system dark mode preference
const isDarkMode = window.matchMedia('(prefers-color-scheme: dark)').matches

// Apply dark mode class if needed
if (isDarkMode) {
  document.documentElement.classList.add('dark')
}

// Listen for system theme changes
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
  if (e.matches) {
    document.documentElement.classList.add('dark')
  } else {
    document.documentElement.classList.remove('dark')
  }
})

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
