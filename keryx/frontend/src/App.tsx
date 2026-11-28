import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Layout } from './components/Layout';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { EncomendasPage } from './pages/EncomendasPage';
import { ProdutosPage } from './pages/ProdutosPage';
import { FichaTecnicaPage } from './pages/FichaTecnicaPage';
import { InsumosPage } from './pages/InsumosPage';
import { ClientesPage } from './pages/ClientesPage';
import { FinanceiroPage } from './pages/FinanceiroPage';
import { ConfiguracoesPage } from './pages/ConfiguracoesPage';
import { PedidoPublicoPage } from './pages/PedidoPublicoPage';

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { token } = useAuth();
  if (!token) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/pedido/:codigo" element={<PedidoPublicoPage />} />

        <Route
          path="/"
          element={
            <PrivateRoute>
              <Layout />
            </PrivateRoute>
          }
        >
          <Route index element={<DashboardPage />} />
          <Route path="encomendas" element={<EncomendasPage />} />
          <Route path="produtos" element={<ProdutosPage />} />
          <Route path="produtos/:id/ficha" element={<FichaTecnicaPage />} />
          <Route path="insumos" element={<InsumosPage />} />
          <Route path="clientes" element={<ClientesPage />} />
          <Route path="financeiro" element={<FinanceiroPage />} />
          <Route path="configuracoes" element={<ConfiguracoesPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}
