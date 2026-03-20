import { useState } from 'react';
import { ArrowLeft, ShoppingBag, MessageCircle, Plus, CheckCircle2, CreditCard } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { CartItemCard } from '../components/CartItemCard';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';

export function CartPage() {
  const navigate = useNavigate();
  const { items, updateQuantity, removeFromCart, priceDetails, clearCart } = useCart();
  const { currentUser, loginWithGoogle } = useAuth();
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);

  const handlePlaceOrder = async () => {
    if (!currentUser) {
      alert("Please login to place an order.");
      loginWithGoogle();
      return;
    }

    setIsPlacingOrder(true);
    try {
      let sellerIds = Array.from(new Set(items.map(item => item.sellerId).filter(Boolean))) as string[];
      if (sellerIds.length === 0) {
        sellerIds = ['system']; // Fallback for seeded products without sellerId
      }
      
      const orderData = {
        customerId: currentUser.uid,
        sellerIds,
        items: JSON.stringify(items),
        totalAmount: priceDetails.totalAmount,
        status: 'pending',
        createdAt: serverTimestamp()
      };

      await addDoc(collection(db, 'orders'), orderData);
      clearCart();
      alert("Order placed successfully!");
      navigate('/orders');
    } catch (error) {
      console.error("Error placing order:", error);
      alert("Failed to place order. Please try again.");
    } finally {
      setIsPlacingOrder(false);
    }
  };

  const handleWhatsAppCheckout = () => {
    // Replace with your actual WhatsApp business number (including country code, no + or spaces)
    const phoneNumber = "1234567890"; 
    
    let message = "🛒 *New Order from Asian Cart*\n\n";
    message += "Hello! I would like to place an order for the following items:\n\n";
    
    items.forEach((item, index) => {
      message += `*${index + 1}. ${item.name}* (${item.weight})\n`;
      message += `   Quantity: ${item.quantity}\n`;
      message += `   Vendor: ${item.vendor}\n`;
      message += `   Price: ${(item.price * item.quantity).toFixed(2)} PLN\n\n`;
    });
    
    message += `*Order Summary:*\n`;
    message += `• Subtotal: ${priceDetails.subtotal.toFixed(2)} PLN\n`;
    message += `• Delivery: FREE\n`;
    if (priceDetails.discount > 0) {
      message += `• Discount: -${priceDetails.discount.toFixed(2)} PLN\n`;
    }
    message += `\n💰 *Total Amount: ${priceDetails.totalAmount.toFixed(2)} PLN*\n\n`;
    message += "Please confirm my order. Thank you!";

    const encodedMessage = encodeURIComponent(message);
    window.open(`https://wa.me/${phoneNumber}?text=${encodedMessage}`, '_blank');
  };

  return (
    <div className="min-h-screen pb-40 bg-surface text-on-surface">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-surface/80 backdrop-blur-xl">
        <div className="flex justify-between items-center px-6 py-5 max-w-2xl mx-auto">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => navigate(-1)}
              className="p-1 hover:bg-surface-container-low rounded-full transition-colors"
            >
              <ArrowLeft size={24} />
            </button>
            <h1 className="font-headline font-bold tracking-tight text-xl">My Cart</h1>
          </div>
          <div className="relative p-1">
            <ShoppingBag size={24} />
            {items.length > 0 && (
              <span className="absolute -top-1 -right-1 bg-primary text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                {items.length}
              </span>
            )}
          </div>
        </div>
      </header>

      <main className="px-6 mt-4 space-y-6 max-w-2xl mx-auto">
        {/* Best Price Badge */}
        {items.length > 0 && priceDetails.discount > 0 && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-secondary-container/20 rounded-3xl p-5 flex items-center gap-4 border border-secondary-container/10"
          >
            <div className="bg-secondary-container p-2.5 rounded-full flex items-center justify-center shadow-sm">
              <CheckCircle2 className="text-secondary" size={24} fill="currentColor" />
            </div>
            <div>
              <p className="font-headline font-bold text-sm text-secondary">Best Price Applied</p>
              <p className="text-xs text-secondary/80 font-medium leading-relaxed">
                You saved {priceDetails.discount.toFixed(2)} PLN by choosing these vendors.
              </p>
            </div>
          </motion.div>
        )}

        {/* Cart Items */}
        <section className="space-y-4">
          <AnimatePresence mode="popLayout">
            {items.length > 0 ? (
              items.map(item => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                >
                  <CartItemCard 
                    item={item} 
                    onUpdateQuantity={updateQuantity} 
                    onRemove={removeFromCart}
                  />
                </motion.div>
              ))
            ) : (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="py-12 text-center space-y-4"
              >
                <div className="w-20 h-20 bg-surface-container rounded-full flex items-center justify-center mx-auto">
                  <ShoppingBag size={32} className="text-outline" />
                </div>
                <p className="text-on-surface-variant font-medium">Your cart is empty</p>
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {items.length > 0 && (
          <>
            {/* Price Details */}
            <section className="bg-surface-container-low rounded-3xl p-6 space-y-5">
              <h2 className="font-headline font-bold text-lg border-b border-outline-variant/15 pb-3">
                Price Details
              </h2>
              <div className="space-y-4">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-on-surface-variant font-medium">Total Items ({priceDetails.totalItems})</span>
                  <span className="font-bold">{priceDetails.subtotal.toFixed(2)} PLN</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-on-surface-variant font-medium">Delivery Fee</span>
                  <span className="text-tertiary font-bold">FREE</span>
                </div>
                {priceDetails.discount > 0 && (
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-on-surface-variant font-medium">Best Price Discount</span>
                    <span className="text-tertiary font-bold">-{priceDetails.discount.toFixed(2)} PLN</span>
                  </div>
                )}
                
                <div className="pt-4 border-t border-outline-variant/15 flex justify-between items-center">
                  <span className="font-headline font-bold text-lg">Total Amount</span>
                  <span className="font-headline font-bold text-2xl text-primary">
                    {priceDetails.totalAmount.toFixed(2)} PLN
                  </span>
                </div>
              </div>
            </section>

            {/* Actions */}
            <section className="flex flex-col gap-4 pt-4">
              <motion.button 
                whileTap={{ scale: 0.98 }}
                onClick={handlePlaceOrder}
                disabled={isPlacingOrder}
                className="bg-primary text-white font-headline font-bold py-5 rounded-full flex items-center justify-center gap-3 shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all text-lg disabled:opacity-50"
              >
                <CreditCard size={24} />
                {isPlacingOrder ? 'Processing...' : 'Place Order'}
              </motion.button>
              <div className="flex items-center gap-4">
                <div className="h-px bg-outline-variant/20 flex-1"></div>
                <span className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">or</span>
                <div className="h-px bg-outline-variant/20 flex-1"></div>
              </div>
              <motion.button 
                whileTap={{ scale: 0.98 }}
                onClick={handleWhatsAppCheckout}
                className="bg-whatsapp text-white font-headline font-bold py-4 rounded-full flex items-center justify-center gap-3 shadow-sm hover:bg-whatsapp/90 transition-all text-base"
              >
                <MessageCircle size={20} fill="currentColor" />
                Checkout via WhatsApp
              </motion.button>
              <motion.button 
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate('/shop')}
                className="bg-surface-container-high text-primary font-headline font-bold py-4 rounded-full flex items-center justify-center gap-2 hover:bg-surface-container-highest transition-all text-base mt-2"
              >
                <Plus size={20} />
                Add More Items
              </motion.button>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
