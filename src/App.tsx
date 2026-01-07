import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';

import ServiceDetailPage from './pages/ServiceDetailPage';
import SearchPage from './pages/SearchPage';
import PlaybooksPage from './pages/PlaybooksPage';
import DashboardPage from './pages/DashboardPage';
import DataPage from './pages/DataPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppShell />}>
          <Route path="/" element={<SearchPage />} />
          <Route path="/services/:code" element={<ServiceDetailPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/playbooks" element={<PlaybooksPage />} />
          <Route path="/data" element={<DataPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
