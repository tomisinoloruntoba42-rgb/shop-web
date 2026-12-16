import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import RequireAuth from './components/RequireAuth';
import RequireRole from './components/RequireRole';
import { MANAGERS, STAFF } from './lib/roles';
import AdminLayout from './pages/admin/AdminLayout';
import AdminOrders from './pages/admin/AdminOrders';
import AdminProducts from './pages/admin/AdminProducts';
import ProductForm from './pages/admin/ProductForm';
import AdminCategories from './pages/admin/AdminCategories';
import AdminUsers from './pages/admin/AdminUsers';
import AdminActivity from './pages/admin/AdminActivity';
import ScrollToTop from './components/ScrollToTop';
import Catalog from './pages/Catalog';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Auth from './pages/Auth';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Checkout from './pages/Checkout';
import Orders from './pages/Orders';
import OrderDetail from './pages/OrderDetail';
import Addresses from './pages/Addresses';
import NotFound from './pages/NotFound';
import DeliveryReturns from './pages/info/DeliveryReturns';
import Terms from './pages/info/Terms';
import Privacy from './pages/info/Privacy';
import Contact from './pages/info/Contact';

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Catalog />} />
          <Route path="products/:id" element={<ProductDetail />} />
          <Route path="cart" element={<Cart />} />
          <Route path="login" element={<Auth mode="login" />} />
          <Route path="register" element={<Auth mode="register" />} />
          <Route path="forgot-password" element={<ForgotPassword />} />
          <Route path="reset-password" element={<ResetPassword />} />
          <Route path="checkout" element={<RequireAuth><Checkout /></RequireAuth>} />
          <Route path="orders" element={<RequireAuth><Orders /></RequireAuth>} />
          <Route path="orders/:id" element={<RequireAuth><OrderDetail /></RequireAuth>} />
          <Route path="addresses" element={<RequireAuth><Addresses /></RequireAuth>} />
          <Route path="admin" element={<RequireRole roles={STAFF}><AdminLayout /></RequireRole>}>
            <Route index element={<Navigate to="orders" replace />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="products" element={<RequireRole roles={MANAGERS}><AdminProducts /></RequireRole>} />
            <Route path="products/new" element={<RequireRole roles={MANAGERS}><ProductForm /></RequireRole>} />
            <Route path="products/:id" element={<RequireRole roles={MANAGERS}><ProductForm /></RequireRole>} />
            <Route path="categories" element={<RequireRole roles={MANAGERS}><AdminCategories /></RequireRole>} />
            <Route path="users" element={<RequireRole roles={MANAGERS}><AdminUsers /></RequireRole>} />
            <Route path="activity" element={<RequireRole roles={['SUPER_ADMIN']}><AdminActivity /></RequireRole>} />
          </Route>
          <Route path="delivery-returns" element={<DeliveryReturns />} />
          <Route path="terms" element={<Terms />} />
          <Route path="privacy" element={<Privacy />} />
          <Route path="contact" element={<Contact />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </>
  );
}
