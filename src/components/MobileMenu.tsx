import { X, Home, ShoppingBag, Heart, Settings, HelpCircle, LogOut } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router-dom';

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

const MENU_ITEMS = [
  { icon: Home, label: 'Home', path: '/' },
  { icon: ShoppingBag, label: 'Shop', path: '/shop' },
  { icon: Heart, label: 'Favorites', path: '/favorites' },
  { icon: Settings, label: 'Settings', path: '/settings' },
  { icon: HelpCircle, label: 'Help & Support', path: '/help' },
];

export function MobileMenu({ isOpen, onClose }: MobileMenuProps) {
  const navigate = useNavigate();

  const handleNavigate = (path: string) => {
    navigate(path);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[60]"
          />

          {/* Sidebar */}
          <motion.div
            key="sidebar"
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 left-0 bottom-0 w-[80%] max-w-[320px] bg-surface shadow-2xl flex flex-col z-[70]"
          >
            {/* Header */}
            <div className="p-6 bg-primary/5 border-b border-outline-variant/20 flex justify-between items-center">
              <div 
                className="flex items-center gap-3 cursor-pointer"
                onClick={() => handleNavigate('/profile')}
              >
                <div className="w-12 h-12 bg-white rounded-full p-0.5 shadow-sm">
                  <div className="w-full h-full rounded-full overflow-hidden bg-surface-container">
                    <img 
                      src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&h=200&fit=crop" 
                      alt="User Profile" 
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                </div>
                <div>
                  <h2 className="font-headline font-bold text-lg leading-tight">Felix Doe</h2>
                  <p className="text-on-surface-variant text-xs font-medium">View Profile</p>
                </div>
              </div>
              <button 
                onClick={onClose}
                className="p-2 bg-surface-container-low rounded-full text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Navigation Links */}
            <nav className="flex-1 overflow-y-auto py-6 px-4 space-y-2">
              {MENU_ITEMS.map((item) => (
                <motion.button
                  key={item.label}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleNavigate(item.path)}
                  className="w-full flex items-center gap-4 px-4 py-3 rounded-2xl hover:bg-surface-container-low transition-colors text-left"
                >
                  <item.icon size={22} className="text-on-surface-variant" />
                  <span className="font-headline font-bold text-sm text-on-surface">{item.label}</span>
                </motion.button>
              ))}
            </nav>

            {/* Footer / Logout */}
            <div className="p-6 border-t border-outline-variant/20">
              <motion.button
                whileTap={{ scale: 0.98 }}
                onClick={onClose}
                className="w-full flex items-center gap-4 px-4 py-3 rounded-2xl hover:bg-error/10 text-error transition-colors text-left"
              >
                <LogOut size={22} />
                <span className="font-headline font-bold text-sm">Log Out</span>
              </motion.button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
