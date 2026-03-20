import { useState, useEffect } from 'react';
import { ArrowLeft, Package, Clock, CheckCircle2, Truck, XCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import { Order, CartItem } from '../types';

const STATUS_CONFIG = {
  pending: { icon: Clock, color: 'text-orange-500', bg: 'bg-orange-500/10', label: 'Pending' },
  processing: { icon: Package, color: 'text-blue-500', bg: 'bg-blue-500/10', label: 'Processing' },
  shipped: { icon: Truck, color: 'text-purple-500', bg: 'bg-purple-500/10', label: 'Shipped' },
  delivered: { icon: CheckCircle2, color: 'text-green-500', bg: 'bg-green-500/10', label: 'Delivered' },
  cancelled: { icon: XCircle, color: 'text-red-500', bg: 'bg-red-500/10', label: 'Cancelled' },
};

export function OrdersPage() {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser) {
      setLoading(false);
      return;
    }

    const q = query(
      collection(db, 'orders'), 
      where('customerId', '==', currentUser.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const ordersData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Order[];
      setOrders(ordersData);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching orders:", error);
      // If index is missing, it will log the URL to create it.
      // Fallback to non-ordered query if index fails during dev
      if (error.message.includes('index')) {
        const fallbackQ = query(collection(db, 'orders'), where('customerId', '==', currentUser.uid));
        onSnapshot(fallbackQ, (fallbackSnapshot) => {
          const fallbackData = fallbackSnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          })) as Order[];
          // Sort manually
          fallbackData.sort((a, b) => (b.createdAt?.toMillis() || 0) - (a.createdAt?.toMillis() || 0));
          setOrders(fallbackData);
          setLoading(false);
        });
      } else {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, [currentUser]);

  if (!currentUser) {
    return (
      <div className="min-h-screen pb-40 bg-surface text-on-surface flex flex-col items-center justify-center p-6">
        <Package size={48} className="text-primary mb-4" />
        <h1 className="font-headline font-bold text-xl mb-2">Please Login</h1>
        <p className="text-on-surface-variant text-center mb-6">You need to be logged in to view your orders.</p>
        <button onClick={() => navigate(-1)} className="bg-primary text-white px-6 py-2 rounded-full font-bold">Go Back</button>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-40 bg-surface text-on-surface">
      <header className="sticky top-0 z-50 bg-surface/80 backdrop-blur-xl">
        <div className="flex justify-between items-center px-6 py-5 max-w-2xl mx-auto border-b border-outline-variant/10">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => navigate(-1)}
              className="p-1 hover:bg-surface-container-low rounded-full transition-colors"
            >
              <ArrowLeft size={24} />
            </button>
            <h1 className="font-headline font-bold tracking-tight text-xl">My Orders</h1>
          </div>
        </div>
      </header>

      <main className="px-6 mt-6 space-y-6 max-w-2xl mx-auto">
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-12 bg-surface-container-lowest rounded-3xl border border-outline-variant/10">
            <div className="w-20 h-20 bg-surface-container rounded-full flex items-center justify-center mx-auto mb-4">
              <Package size={32} className="text-outline" />
            </div>
            <p className="text-on-surface-variant font-medium">No orders yet</p>
            <button 
              onClick={() => navigate('/shop')}
              className="mt-6 bg-primary/10 text-primary px-6 py-2 rounded-full font-bold text-sm hover:bg-primary hover:text-white transition-colors"
            >
              Start Shopping
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map(order => {
              const items: CartItem[] = JSON.parse(order.items || '[]');
              const StatusIcon = STATUS_CONFIG[order.status].icon;
              
              return (
                <div key={order.id} className="bg-surface-container-lowest rounded-3xl p-5 shadow-sm border border-outline-variant/10">
                  <div className="flex justify-between items-start mb-4 pb-4 border-b border-outline-variant/10">
                    <div>
                      <p className="text-xs text-on-surface-variant font-bold uppercase tracking-wider mb-1">Order #{order.id.slice(-6).toUpperCase()}</p>
                      <p className="text-sm font-medium">
                        {order.createdAt?.toDate ? order.createdAt.toDate().toLocaleDateString() : 'Just now'}
                      </p>
                    </div>
                    <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${STATUS_CONFIG[order.status].bg} ${STATUS_CONFIG[order.status].color}`}>
                      <StatusIcon size={14} />
                      {STATUS_CONFIG[order.status].label}
                    </div>
                  </div>
                  
                  <div className="space-y-3 mb-4">
                    {items.map((item, idx) => (
                      <div key={idx} className="flex justify-between items-center text-sm">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-surface-container overflow-hidden flex-shrink-0">
                            <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          </div>
                          <div>
                            <p className="font-bold line-clamp-1">{item.name}</p>
                            <p className="text-xs text-on-surface-variant">Qty: {item.quantity}</p>
                          </div>
                        </div>
                        <p className="font-bold">{(item.price * item.quantity).toFixed(2)} PLN</p>
                      </div>
                    ))}
                  </div>
                  
                  <div className="flex justify-between items-center pt-4 border-t border-outline-variant/10">
                    <span className="font-bold text-on-surface-variant">Total Amount</span>
                    <span className="font-headline font-bold text-lg text-primary">{order.totalAmount.toFixed(2)} PLN</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
