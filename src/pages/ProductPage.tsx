import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Heart, Share2, Minus, Plus, ShoppingBag } from 'lucide-react';
import { motion } from 'motion/react';
import { useState, useEffect } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { Product } from '../types';
import { useCart } from '../contexts/CartContext';

export function ProductPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [isFavorite, setIsFavorite] = useState(false);
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;

    const fetchProduct = async () => {
      try {
        const docRef = doc(db, 'products', id);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          setProduct({ id: docSnap.id, ...docSnap.data() } as Product);
        } else {
          setProduct(null);
        }
      } catch (error) {
        console.error("Error fetching product:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface text-on-surface">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-surface text-on-surface">
        <h2 className="font-headline font-bold text-xl mb-4">Product not found</h2>
        <button 
          onClick={() => navigate('/shop')}
          className="bg-primary text-white px-6 py-3 rounded-full font-bold"
        >
          Back to Shop
        </button>
      </div>
    );
  }

  const handleAddToCart = () => {
    addToCart(product, quantity);
    navigate('/cart');
  };

  return (
    <div className="min-h-screen pb-32 bg-surface text-on-surface">
      {/* Header */}
      <header className="fixed top-0 w-full z-50 flex justify-between items-center px-6 py-5 bg-gradient-to-b from-black/50 to-transparent">
        <button 
          onClick={() => navigate(-1)}
          className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-white/30 transition-colors"
        >
          <ArrowLeft size={20} />
        </button>
        <div className="flex gap-3">
          <button className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-white/30 transition-colors">
            <Share2 size={20} />
          </button>
          <button 
            onClick={() => setIsFavorite(!isFavorite)}
            className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-white/30 transition-colors"
          >
            <Heart size={20} fill={isFavorite ? "currentColor" : "none"} className={isFavorite ? "text-error" : ""} />
          </button>
        </div>
      </header>

      {/* Product Image */}
      <div className="w-full h-[50vh] bg-surface-container relative">
        <img 
          src={product.imageUrl} 
          alt={product.name} 
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
        <div className="absolute bottom-0 w-full h-1/3 bg-gradient-to-t from-surface to-transparent" />
      </div>

      {/* Product Details */}
      <main className="px-6 -mt-6 relative z-10 max-w-2xl mx-auto">
        <div className="bg-surface rounded-t-[2.5rem] pt-2">
          <div className="w-12 h-1.5 bg-outline-variant/30 rounded-full mx-auto mb-6" />
          
          <div className="flex justify-between items-start gap-4">
            <div>
              <span className="inline-block px-3 py-1 bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider rounded-full mb-3">
                {product.category}
              </span>
              <h1 className="font-headline font-extrabold text-2xl tracking-tight leading-tight mb-2">
                {product.name}
              </h1>
              <p className="text-on-surface-variant font-medium">{product.weight}</p>
            </div>
            <div className="text-right">
              <span className="font-headline font-extrabold text-3xl text-primary block">
                {product.price.toFixed(2)}
              </span>
              <span className="text-sm text-on-surface-variant font-medium">PLN</span>
            </div>
          </div>

          <div className="mt-8 space-y-4">
            <h3 className="font-headline font-bold text-lg">Description</h3>
            <p className="text-on-surface-variant leading-relaxed">
              Experience the authentic taste of {product.name}. Carefully sourced and packed to ensure maximum freshness and quality. Perfect for your daily needs and special occasions.
            </p>
          </div>

          <div className="mt-8 space-y-4">
            <h3 className="font-headline font-bold text-lg">Delivery Info</h3>
            <div className="bg-surface-container-lowest p-4 rounded-2xl border border-outline-variant/10 flex items-center gap-4">
              <div className="w-12 h-12 bg-secondary-container/30 rounded-full flex items-center justify-center text-secondary-fixed-dim">
                <ShoppingBag size={24} />
              </div>
              <div>
                <p className="font-bold text-sm">Free Delivery</p>
                <p className="text-xs text-on-surface-variant mt-0.5">Estimated delivery in 30-45 mins</p>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Bottom Action Bar */}
      <div className="fixed bottom-0 left-0 w-full bg-surface border-t border-outline-variant/10 p-6 pb-8 z-50">
        <div className="max-w-2xl mx-auto flex items-center gap-6">
          <div className="flex items-center gap-4 bg-surface-container-low rounded-full p-2">
            <button 
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors"
            >
              <Minus size={20} />
            </button>
            <span className="font-headline font-bold text-lg w-4 text-center">{quantity}</span>
            <button 
              onClick={() => setQuantity(quantity + 1)}
              className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors"
            >
              <Plus size={20} />
            </button>
          </div>
          
          <motion.button 
            whileTap={{ scale: 0.98 }}
            onClick={handleAddToCart}
            className="flex-1 bg-primary text-white font-headline font-bold py-4 rounded-full flex items-center justify-center gap-2 shadow-lg shadow-primary/20 active:bg-primary/90 transition-all"
          >
            <ShoppingBag size={20} />
            Add to Cart - {(product.price * quantity).toFixed(2)} PLN
          </motion.button>
        </div>
      </div>
    </div>
  );
}
