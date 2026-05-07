import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useStore } from './hooks/useStore';
import { StoreContext } from './hooks/useStoreCtx';
import { Sidebar, MobileNav } from './components/layout/Layout';
import OnboardingPage from './pages/OnboardingPage';
import DashboardPage from './pages/DashboardPage';
import SubjectsPage from './pages/SubjectsPage';
import SubjectDetailPage from './pages/SubjectDetailPage';
import DeliveriesPage from './pages/DeliveriesPage';
import DeliveryDetailPage from './pages/DeliveryDetailPage';
import CalendarPage from './pages/CalendarPage';
import SettingsPage from './pages/SettingsPage';

export default function App() {
  const store = useStore();

  // Show onboarding if no user
  if (!store.userSettings) {
    return (
      <StoreContext.Provider value={store}>
        <OnboardingPage />
      </StoreContext.Provider>
    );
  }

  return (
    <StoreContext.Provider value={store}>
      <BrowserRouter>
        <div className="min-h-screen bg-surface-0 text-white font-sans">
          <Sidebar userName={store.userSettings.userName} />
          <MobileNav />
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/materias" element={<SubjectsPage />} />
            <Route path="/materias/:id" element={<SubjectDetailPage />} />
            <Route path="/entregas" element={<DeliveriesPage />} />
            <Route path="/entregas/:id" element={<DeliveryDetailPage />} />
            <Route path="/calendario" element={<CalendarPage />} />
            <Route path="/ajustes" element={<SettingsPage />} />
          </Routes>
        </div>
      </BrowserRouter>
    </StoreContext.Provider>
  );
}
