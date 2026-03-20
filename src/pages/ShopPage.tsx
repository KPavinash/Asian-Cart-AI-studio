import { useState, useEffect, useMemo } from 'react';
import { Search, Filter, Plus, Package, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate, useLocation } from 'react-router-dom';
import { collection, query, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { Product } from '../types';
import { useCart } from '../contexts/CartContext';

const CATEGORIES = [
  'All', 
  'Spices', 
  'Rice/Grains', 
  'Snacks', 
  'Sweets', 
  'Frozen', 
  'Pickles', 
  'Pooja Needs', 
  'Tea/Coffee',
  'Dairy', 
  'Groceries', 
  'Beverages'
];

export function ShopPage() {
  const location = useLocation();
  const [activeCategory, setActiveCategory] = useState(location.state?.category || 'All');
  const [searchQuery, setSearchQuery] = useState(location.state?.searchQuery || '');
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  
  // Filter States
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 1000]);
  const [selectedSellers, setSelectedSellers] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<'relevance' | 'price_asc' | 'price_desc'>('relevance');

  const navigate = useNavigate();
  const { addToCart } = useCart();

  useEffect(() => {
    if (location.state?.category) {
      setActiveCategory(location.state.category);
    }
    if (location.state?.searchQuery) {
      setSearchQuery(location.state.searchQuery);
    }
  }, [location.state?.category, location.state?.searchQuery]);

  useEffect(() => {
    const q = query(collection(db, 'products'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const productsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Product[];
      setProducts(productsData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Extract unique sellers for the filter
  const uniqueSellers = useMemo(() => {
    const sellers = new Set(products.map(p => p.sellerId).filter(Boolean));
    return Array.from(sellers) as string[];
  }, [products]);

  const filteredProducts = useMemo(() => {
    // Create a new array to avoid mutating the original state
    let result = [...products];

    // Category Filter
    if (activeCategory !== 'All') {
      result = result.filter(p => p.category === activeCategory);
    }

    // Search Filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      result = result.filter(p => {
        const nameMatch = p.name ? p.name.toLowerCase().includes(query) : false;
        const categoryMatch = p.category ? p.category.toLowerCase().includes(query) : false;
        const descriptionMatch = p.description ? p.description.toLowerCase().includes(query) : false;
        return nameMatch || categoryMatch || descriptionMatch;
      });
    }

    // Price Filter
    result = result.filter(p => {
      const price = Number(p.price) || 0;
      return price >= priceRange[0] && price <= priceRange[1];
    });

    // Seller Filter
    if (selectedSellers.length > 0) {
      result = result.filter(p => p.sellerId && selectedSellers.includes(p.sellerId));
    }

    // Sorting
    if (sortBy === 'price_asc') {
      result.sort((a, b) => (Number(a.price) || 0) - (Number(b.price) || 0));
    } else if (sortBy === 'price_desc') {
      result.sort((a, b) => (Number(b.price) || 0) - (Number(a.price) || 0));
    }

    return result;
  }, [products, activeCategory, searchQuery, priceRange, selectedSellers, sortBy]);

  const toggleSeller = (sellerId: string) => {
    setSelectedSellers(prev => 
      prev.includes(sellerId) 
        ? prev.filter(id => id !== sellerId)
        : [...prev, sellerId]
    );
  };

  const clearFilters = () => {
    setPriceRange([0, 1000]);
    setSelectedSellers([]);
    setSortBy('relevance');
    setActiveCategory('All');
    setSearchQuery('');
  };

  return (
    <div className="min-h-screen pb-40 bg-surface text-on-surface">
      <header className="sticky top-0 z-40 bg-surface/80 backdrop-blur-xl px-6 py-5">
        <h1 className="font-headline font-extrabold text-2xl tracking-tight">Shop</h1>
        
        <div className="mt-4 flex gap-3">
          <div className="relative flex-grow">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant" size={20} />
            <input 
              type="text" 
              placeholder="Search products..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-surface-container-low rounded-full py-3 pl-12 pr-4 text-sm font-medium focus:ring-2 focus:ring-primary/20 outline-none transition-all"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-on-surface"
              >
                <X size={16} />
              </button>
            )}
          </div>
          <button 
            onClick={() => setIsFilterOpen(!isFilterOpen)}
            className={`p-3 rounded-full transition-colors ${isFilterOpen ? 'bg-primary text-white' : 'bg-surface-container-low text-on-surface hover:bg-surface-container-high'}`}
          >
            <Filter size={20} />
          </button>
        </div>

        <div className="flex gap-2 mt-4 overflow-x-auto pb-2 scrollbar-hide">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-1.5 rounded-full text-sm font-bold whitespace-nowrap transition-colors ${
                activeCategory === cat 
                  ? 'bg-primary text-white' 
                  : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </header>

      <main className="px-6 mt-4 max-w-2xl mx-auto">
        <AnimatePresence>
          {isFilterOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0, marginBottom: 0 }}
              animate={{ opacity: 1, height: 'auto', marginBottom: 24 }}
              exit={{ opacity: 0, height: 0, marginBottom: 0 }}
              className="bg-surface-container-lowest rounded-3xl p-6 shadow-sm border border-outline-variant/20 overflow-hidden"
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="font-headline font-bold text-lg">Filters</h2>
                <button 
                  onClick={clearFilters}
                  className="text-sm font-bold text-primary hover:text-primary/80 transition-colors"
                >
                  Clear All
                </button>
              </div>

              <div className="space-y-6">
                {/* Sort By */}
                <div className="space-y-3">
                  <h3 className="text-sm font-bold text-on-surface-variant uppercase tracking-wider">Sort By</h3>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { id: 'relevance', label: 'Relevance' },
                      { id: 'price_asc', label: 'Price: Low to High' },
                      { id: 'price_desc', label: 'Price: High to Low' }
                    ].map(option => (
                      <button
                        key={option.id}
                        onClick={() => setSortBy(option.id as any)}
                        className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                          sortBy === option.id 
                            ? 'bg-primary/10 text-primary border border-primary/20' 
                            : 'bg-surface-container-low text-on-surface hover:bg-surface-container-high border border-transparent'
                        }`}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Price Range */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <h3 className="text-sm font-bold text-on-surface-variant uppercase tracking-wider">Price Range</h3>
                    <span className="text-sm font-bold text-primary">{priceRange[0]} - {priceRange[1]} PLN</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <input 
                      type="number" 
                      value={priceRange[0]}
                      onChange={(e) => setPriceRange([Number(e.target.value), priceRange[1]])}
                      className="w-full bg-surface-container-low rounded-xl px-4 py-2 text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                      placeholder="Min"
                    />
                    <span className="text-on-surface-variant">-</span>
                    <input 
                      type="number" 
                      value={priceRange[1]}
                      onChange={(e) => setPriceRange([priceRange[0], Number(e.target.value)])}
                      className="w-full bg-surface-container-low rounded-xl px-4 py-2 text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                      placeholder="Max"
                    />
                  </div>
                </div>

                {/* Sellers */}
                {uniqueSellers.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="text-sm font-bold text-on-surface-variant uppercase tracking-wider">Sellers</h3>
                    <div className="flex flex-wrap gap-2">
                      {uniqueSellers.map(sellerId => (
                        <button
                          key={sellerId}
                          onClick={() => toggleSeller(sellerId)}
                          className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                            selectedSellers.includes(sellerId)
                              ? 'bg-primary/10 text-primary border border-primary/20' 
                              : 'bg-surface-container-low text-on-surface hover:bg-surface-container-high border border-transparent'
                          }`}
                        >
                          Seller {sellerId.slice(0, 4)}...
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-20">
            <Package size={48} className="mx-auto text-outline-variant mb-4" />
            <p className="text-on-surface-variant font-medium">No products found.</p>
            {(searchQuery || activeCategory !== 'All' || priceRange[0] > 0 || priceRange[1] < 1000 || selectedSellers.length > 0) && (
              <button 
                onClick={clearFilters}
                className="mt-4 text-primary font-bold hover:underline"
              >
                Clear all filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4">
            {filteredProducts.map(product => (
              <motion.div 
                key={product.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                onClick={() => navigate(`/product/${product.id}`)}
                className="bg-surface-container-lowest rounded-3xl p-3 shadow-sm flex flex-col cursor-pointer hover:shadow-md transition-shadow"
              >
                <div className="aspect-square rounded-2xl overflow-hidden bg-surface-container mb-3">
                  <img 
                    src={product.imageUrl} 
                    alt={product.name} 
                    className="w-full h-full object-cover" 
                    referrerPolicy="no-referrer" 
                  />
                </div>
                <div className="flex-grow flex flex-col justify-between">
                  <div>
                    <h3 className="font-headline font-bold text-sm line-clamp-2 leading-tight">{product.name}</h3>
                    <p className="text-xs text-on-surface-variant mt-1 font-medium">{product.weight}</p>
                  </div>
                  <div className="flex items-center justify-between mt-3">
                    <span className="font-bold text-primary">{product.price.toFixed(2)} PLN</span>
                    <motion.button 
                      whileTap={{ scale: 0.9 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        addToCart(product, 1);
                      }}
                      className="bg-primary/10 text-primary p-1.5 rounded-full hover:bg-primary hover:text-white transition-colors"
                    >
                      <Plus size={18} />
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
