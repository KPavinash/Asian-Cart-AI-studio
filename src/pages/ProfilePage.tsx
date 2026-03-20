import { Package, MapPin, CreditCard, Settings, HelpCircle, LogOut, ChevronRight, Store } from 'lucide-react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const MENU_ITEMS = [
  { icon: Package, label: 'My Orders', subtitle: 'Track, return, or buy things again', path: '/orders' },
  { icon: MapPin, label: 'Saved Addresses', subtitle: 'Manage delivery locations', path: '/addresses' },
  { icon: CreditCard, label: 'Payment Methods', subtitle: 'Manage your saved cards', path: '/payments' },
  { icon: Settings, label: 'Settings', subtitle: 'Notifications, password, language', path: '/settings' },
  { icon: HelpCircle, label: 'Help & Support', subtitle: 'Contact us, FAQs', path: '/help' },
];

export function ProfilePage() {
  const navigate = useNavigate();
  const { currentUser, userRole, loginWithGoogle, logout } = useAuth();

  if (!currentUser) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-surface text-on-surface p-6">
        <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-6">
          <Package size={32} className="text-primary" />
        </div>
        <h1 className="font-headline font-extrabold text-2xl tracking-tight mb-2 text-center">Profile</h1>
        <p className="text-on-surface-variant mb-8 text-center">Login to manage your orders, addresses, and settings.</p>
        <button 
          onClick={loginWithGoogle}
          className="bg-primary text-white font-headline font-bold py-4 px-8 rounded-full shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all"
        >
          Login with Google
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-40 bg-surface text-on-surface">
      <header className="px-6 py-8 bg-primary/5 rounded-b-[3rem]">
        <h1 className="font-headline font-extrabold text-2xl tracking-tight mb-6">Profile</h1>
        
        <div className="flex items-center gap-5">
          <div className="w-20 h-20 bg-white rounded-full p-1 shadow-sm">
            <div className="w-full h-full rounded-full overflow-hidden bg-surface-container">
              <img 
                src={currentUser.photoURL || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&h=200&fit=crop"} 
                alt="User Profile" 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
          <div>
            <h2 className="font-headline font-bold text-xl">{currentUser.displayName || 'User'}</h2>
            <p className="text-on-surface-variant text-sm font-medium">{currentUser.email}</p>
            <span className="inline-block mt-2 px-2 py-0.5 bg-primary/20 text-primary text-[10px] font-bold uppercase tracking-wider rounded-md">
              {userRole}
            </span>
          </div>
        </div>
      </header>

      <main className="px-6 mt-8 space-y-6 max-w-2xl mx-auto">
        {(userRole === 'seller' || userRole === 'admin') && (
          <motion.div 
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/seller')}
            className="bg-primary text-white rounded-3xl p-4 shadow-md flex items-center justify-between cursor-pointer hover:bg-primary/90 transition-colors"
          >
            <div className="flex items-center gap-4">
              <div className="bg-white/20 p-3 rounded-full">
                <Store size={20} />
              </div>
              <div>
                <h3 className="font-headline font-bold text-sm">Seller Dashboard</h3>
                <p className="text-xs text-white/80 mt-0.5 font-medium">Manage your products and store</p>
              </div>
            </div>
            <ChevronRight size={20} className="text-white/50" />
          </motion.div>
        )}

        <div className="bg-surface-container-lowest rounded-3xl p-2 shadow-sm">
          {MENU_ITEMS.map((item, index) => (
            <motion.div 
              key={item.label}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate(item.path)}
              className={`flex items-center justify-between p-4 cursor-pointer hover:bg-surface-container-low transition-colors rounded-2xl ${
                index !== MENU_ITEMS.length - 1 ? 'border-b border-outline-variant/10' : ''
              }`}
            >
              <div className="flex items-center gap-4">
                <div className="bg-secondary-container/30 p-3 rounded-full text-secondary-fixed-dim">
                  <item.icon size={20} />
                </div>
                <div>
                  <h3 className="font-headline font-bold text-sm">{item.label}</h3>
                  <p className="text-xs text-on-surface-variant mt-0.5 font-medium">{item.subtitle}</p>
                </div>
              </div>
              <ChevronRight size={20} className="text-on-surface-variant/50" />
            </motion.div>
          ))}
        </div>

        <motion.button 
          whileTap={{ scale: 0.98 }}
          onClick={logout}
          className="w-full bg-error/10 text-error font-headline font-bold py-4 rounded-2xl flex items-center justify-center gap-2 active:bg-error/20 transition-all shadow-sm"
        >
          <LogOut size={20} />
          Log Out
        </motion.button>
      </main>
    </div>
  );
}
