import { Home, Store, Search, ShoppingCart, User } from "lucide-react";
import { motion } from "motion/react";
import { useNavigate } from "react-router-dom";

interface MainBottomNavProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  cartCount?: number;
}

export function MainBottomNav({ activeTab, cartCount = 0 }: MainBottomNavProps) {
  const navigate = useNavigate();

  const handleTabChange = (id: string) => {
    if (id === 'home') navigate('/');
    if (id === 'shop' || id === 'search') navigate('/shop');
    if (id === 'cart') navigate('/cart');
    if (id === 'profile') navigate('/profile');
  };

  const navItems = [
    { id: "home", icon: Home, label: "Home" },
    { id: "shop", icon: Store, label: "Shop" },
    { id: "search", icon: Search, label: "Search", isLarge: true },
    { id: "cart", icon: ShoppingCart, label: "Cart", badge: cartCount },
    { id: "profile", icon: User, label: "Profile" },
  ];

  return (
    <nav className="fixed bottom-0 left-0 w-full bg-white/90 backdrop-blur-xl border-t border-outline-variant/10 shadow-[0_-8px_32px_rgba(26,28,28,0.06)] z-50 rounded-t-[3.5rem] px-6 pb-10 pt-4 flex justify-between items-center">
      {navItems.map((item) => {
        const isActive = activeTab === item.id || (activeTab === 'shop' && item.id === 'search');
        
        if (item.isLarge) {
          return (
            <div key={item.id} className="relative -top-12">
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={() => handleTabChange(item.id)}
                className={`w-20 h-20 rounded-full flex items-center justify-center shadow-2xl shadow-primary/40 transition-all ${
                  isActive ? "bg-primary text-white" : "bg-primary text-white"
                }`}
              >
                <item.icon size={32} strokeWidth={2.5} />
              </motion.button>
              <span className={`absolute -bottom-8 left-1/2 -translate-x-1/2 font-headline text-[10px] font-bold ${
                isActive ? "text-primary" : "text-on-surface opacity-60"
              }`}>
                {item.label}
              </span>
            </div>
          );
        }

        return (
          <motion.button
            key={item.id}
            whileTap={{ scale: 0.9 }}
            onClick={() => handleTabChange(item.id)}
            className={`flex flex-col items-center justify-center gap-1 transition-all ${
              isActive 
                ? "bg-secondary-container text-secondary-fixed-dim rounded-full px-5 py-2.5 font-bold shadow-sm" 
                : "text-on-surface opacity-60 hover:bg-surface-container-low rounded-full px-4 py-2"
            }`}
          >
            <div className="relative">
              <item.icon 
                size={22} 
                fill={isActive ? "currentColor" : "none"} 
                strokeWidth={isActive ? 2.5 : 2}
              />
              {item.badge !== undefined && item.badge > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-primary text-white text-[9px] font-extrabold w-4 h-4 rounded-full flex items-center justify-center border-2 border-white">
                  {item.badge}
                </span>
              )}
            </div>
            <span className="font-headline text-[10px] font-bold tracking-tight">
              {item.label}
            </span>
          </motion.button>
        );
      })}
    </nav>
  );
}
