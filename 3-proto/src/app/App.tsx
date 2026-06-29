import { Routes, Route, Navigate } from 'react-router-dom';
import { MainLayout } from '@/components/layout/MainLayout';
import { NotFound } from '@/components/pages/NotFound';
import { SiniestrosList } from '@/features/pram/components/SiniestrosList';
import { SiniestroDetail } from '@/features/pram/components/SiniestroDetail';
import { ActividadesList } from '@/features/pram/components/ActividadesList';
import { ActividadForm } from '@/features/pram/components/ActividadForm';

function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<Navigate to="/siniestros" replace />} />
        <Route path="/siniestros" element={<SiniestrosList />} />
        <Route path="/siniestros/:id" element={<SiniestroDetail />} />
        <Route path="/actividades" element={<ActividadesList />} />
        <Route path="/actividades/:id" element={<ActividadForm />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

export default App;
