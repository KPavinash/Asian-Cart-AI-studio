import { Routes, Route, useLocation } from 'react-router-dom';
import { HomePage } from './pages/HomePage';
import { CartPage } from './pages/CartPage';
import { ShopPage } from './pages/ShopPage';
import { ProfilePage } from './pages/ProfilePage';
import { ProductPage } from './pages/ProductPage';
import { FavoritesPage } from './pages/FavoritesPage';
import { SettingsPage } from './pages/SettingsPage';
import { HelpPage } from './pages/HelpPage';
import { OrdersPage } from './pages/OrdersPage';
import { AddressesPage } from './pages/AddressesPage';
import { PaymentsPage } from './pages/PaymentsPage';
import { SellerDashboard } from './pages/SellerDashboard';
import { MainBottomNav } from './components/MainBottomNav';
import { AuthProvider } from './contexts/AuthContext';
import { CartProvider, useCart } from './contexts/CartContext';

function AppContent() {
  const location = useLocation();
  const { cartCount } = useCart();
  
  // Determine active tab based on current path
  const getActiveTab = () => {
    const path = location.pathname;
    if (path === '/') return 'home';
    if (path.startsWith('/shop') || path.startsWith('/product')) return 'shop';
    if (path === '/cart') return 'cart';
    if (
      path === '/profile' || 
      path === '/favorites' || 
      path === '/settings' || 
      path === '/help' || 
      path === '/orders' || 
      path === '/addresses' || 
      path === '/payments' ||
      path === '/seller'
    ) return 'profile';
    return 'home';
  };

  return (
    <div className="min-h-screen bg-surface">
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/shop" element={<ShopPage />} />
        <Route path="/product/:id" element={<ProductPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/favorites" element={<FavoritesPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/help" element={<HelpPage />} />
        <Route path="/orders" element={<OrdersPage />} />
        <Route path="/addresses" element={<AddressesPage />} />
        <Route path="/payments" element={<PaymentsPage />} />
        <Route path="/seller" element={<SellerDashboard />} />
      </Routes>
      <MainBottomNav 
        activeTab={getActiveTab()} 
        onTabChange={() => {}} // Handled inside MainBottomNav now
        cartCount={cartCount} 
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <AppContent />
      </CartProvider>
    </AuthProvider>
  );
}
