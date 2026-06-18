import { Routes, Route } from 'react-router-dom'
import HomePage from './pages/HomePage.jsx'
import DetectPage from './pages/DetectPage.jsx'
import ResultPage from './pages/ResultPage.jsx'
import AuthPage from './pages/AuthPage.jsx'

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/detect" element={<DetectPage />} />
      <Route path="/result" element={<ResultPage />} />
      <Route path="/auth" element={<AuthPage />} />
    </Routes>
  )
}

export default App
