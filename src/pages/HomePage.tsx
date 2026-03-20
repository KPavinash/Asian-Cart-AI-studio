import { useState } from "react";
import { Menu, Search, Mic, User } from "lucide-react";
import { motion } from "motion/react";
import { useNavigate } from "react-router-dom";
import { Category, Store } from "../types";
import { CategoryItem } from "../components/CategoryItem";
import { StoreCard } from "../components/StoreCard";
import { HeroBanner } from "../components/HeroBanner";
import { MobileMenu } from "../components/MobileMenu";

const CATEGORIES: Category[] = [
  { id: "1", name: "Spices", icon: "restaurant" },
  { id: "2", name: "Rice/Grains", icon: "grass" },
  { id: "3", name: "Snacks", icon: "cookie" },
  { id: "4", name: "Sweets", icon: "cake" },
  { id: "5", name: "Frozen", icon: "ac_unit" },
  { id: "6", name: "Pickles", icon: "liquor" },
  { id: "7", name: "Pooja Needs", icon: "temple_hindu" },
  { id: "8", name: "Tea/Coffee", icon: "coffee" },
];

const STORES: Store[] = [
  { id: "1", name: "Desi Bazaar", location: "Warsaw, Central", rating: 4.8, imageUrl: "https://images.unsplash.com/photo-1534723452862-4c874018d66d?w=400&h=400&fit=crop" },
  { id: "2", name: "Little India", location: "Krakow, Old Town", rating: 4.6, imageUrl: "https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=400&h=400&fit=crop" },
  { id: "3", name: "Spice Route", location: "Warsaw, Praga", rating: 4.9, imageUrl: "https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=400&h=400&fit=crop" },
  { id: "4", name: "Curry Corner", location: "Wrocław", rating: 4.5, imageUrl: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=400&h=400&fit=crop" },
  { id: "5", name: "Authentic Asian", location: "Gdańsk", rating: 4.7, imageUrl: "https://images.unsplash.com/photo-1583258292688-d0213dc5a3a8?w=400&h=400&fit=crop" },
];

export function HomePage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-surface text-on-surface pb-40">
      <MobileMenu isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} />
      
      {/* Header */}
      <header className="px-6 py-6 flex justify-between items-center sticky top-0 z-50 bg-surface/80 backdrop-blur-xl">
        <div className="flex items-center gap-4">
          <button onClick={() => setIsMenuOpen(true)} className="p-2 -ml-2 rounded-full hover:bg-surface-container-low transition-colors">
            <Menu size={24} className="text-primary" />
          </button>
          <h1 className="font-headline font-extrabold text-2xl text-primary tracking-tight">
            Asian Cart
          </h1>
        </div>
        <div 
          onClick={() => navigate('/profile')}
          className="w-10 h-10 bg-secondary-container rounded-full overflow-hidden border-2 border-white shadow-sm cursor-pointer"
        >
          <img 
            src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&h=200&fit=crop" 
            alt="User Profile" 
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>
      </header>

      <main className="px-6 space-y-8 max-w-2xl mx-auto">
        {/* Search Bar */}
        <form 
          className="relative group"
          onSubmit={(e) => {
            e.preventDefault();
            const formData = new FormData(e.currentTarget);
            const query = formData.get('searchQuery');
            if (query) {
              navigate('/shop', { state: { searchQuery: query } });
            }
          }}
        >
          <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
            <Search size={20} className="text-on-surface-variant group-focus-within:text-primary transition-colors" />
          </div>
          <input 
            type="text" 
            name="searchQuery"
            placeholder="Search spices, rice, or sweets..." 
            className="w-full bg-surface-container-low border-none rounded-full py-4 pl-12 pr-12 font-headline text-sm font-medium focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all shadow-sm"
          />
          <button type="submit" className="absolute inset-y-0 right-4 flex items-center">
            <Search size={20} className="text-on-surface-variant cursor-pointer hover:text-primary transition-colors" />
          </button>
        </form>

        {/* Hero Banner */}
        <HeroBanner />

        {/* Categories */}
        <section className="space-y-4">
          <div className="flex justify-between items-end">
            <h2 className="font-headline font-extrabold text-xl tracking-tight">
              Explore Categories
            </h2>
            <button 
              onClick={() => navigate('/shop')}
              className="text-primary font-headline font-bold text-sm hover:underline transition-all"
            >
              View All
            </button>
          </div>
          <div className="grid grid-cols-4 gap-y-6 gap-x-4">
            {CATEGORIES.map(category => (
              <div key={category.id}>
                <CategoryItem category={category} />
              </div>
            ))}
          </div>
        </section>

        {/* Nearby Stores */}
        <section className="space-y-4">
          <h2 className="font-headline font-extrabold text-xl tracking-tight">
            Nearby Stores
          </h2>
          <div className="space-y-4">
            {STORES.map(store => (
              <div key={store.id}>
                <StoreCard store={store} />
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
