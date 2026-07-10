import { Routes, Route } from 'react-router-dom'
import { BankProvider } from './lib/BankContext'
import Home from './pages/Home'
import TopicPicker from './pages/TopicPicker'
import Session from './pages/Session'
import Admin from './pages/Admin'

export default function App() {
  return (
    <BankProvider>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/estudiar" element={<TopicPicker />} />
        <Route path="/sesion" element={<Session />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="*" element={<Home />} />
      </Routes>
    </BankProvider>
  )
}
