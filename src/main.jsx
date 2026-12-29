import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import { loadContent } from './content/content.js'
import './index.css'

loadContent().then(() => createRoot(document.getElementById('root')).render(<App />))
