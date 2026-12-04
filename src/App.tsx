import { useState } from 'react';
import Landing from '@/components/Landing';
import Dashboard from '@/components/Dashboard';

export default function App() {
  const [showDashboard, setShowDashboard] = useState(false);

  function goDashboard() {
    setShowDashboard(true);
    window.scrollTo({ top: 0 });
  }

  function goHome() {
    setShowDashboard(false);
    window.scrollTo({ top: 0 });
  }

  return showDashboard ? <Dashboard onHome={goHome} /> : <Landing onGetStarted={goDashboard} />;
}
