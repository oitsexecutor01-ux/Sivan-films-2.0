import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import { loadContent } from './content/content.js'
import './index.css'

// After an update of the website, parts of the old version are gone: open the new one, once.
addEventListener('vite:preloadError', (e) => {
  try { if (sessionStorage.getItem('reopened')) return; sessionStorage.setItem('reopened', '1') } catch { return }
  e.preventDefault()
  location.reload()
})

loadContent().then(() => createRoot(document.getElementById('root')).render(<App />))
