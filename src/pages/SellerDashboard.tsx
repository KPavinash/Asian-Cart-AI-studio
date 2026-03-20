import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Edit2, Trash2, LogOut, Package, ArrowLeft, Upload, Image as ImageIcon, ShoppingBag, Clock, CheckCircle2, Truck, XCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { collection, query, where, onSnapshot, addDoc, updateDoc, deleteDoc, doc, serverTimestamp, orderBy } from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import { Product, Order, CartItem } from '../types';

const STATUS_CONFIG = {
  pending: { icon: Clock, color: 'text-orange-500', bg: 'bg-orange-500/10', label: 'Pending' },
  processing: { icon: Package, color: 'text-blue-500', bg: 'bg-blue-500/10', label: 'Processing' },
  shipped: { icon: Truck, color: 'text-purple-500', bg: 'bg-purple-500/10', label: 'Shipped' },
  delivered: { icon: CheckCircle2, color: 'text-green-500', bg: 'bg-green-500/10', label: 'Delivered' },
  cancelled: { icon: XCircle, color: 'text-red-500', bg: 'bg-red-500/10', label: 'Cancelled' },
};

export function SellerDashboard() {
  const { currentUser, userRole, logout, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'products' | 'orders'>('products');
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [currentProduct, setCurrentProduct] = useState<Partial<Product> | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!currentUser || (userRole !== 'seller' && userRole !== 'admin')) return;

    // Fetch Products
    const qProducts = query(collection(db, 'products'), where('sellerId', '==', currentUser.uid));
    const unsubscribeProducts = onSnapshot(qProducts, (snapshot) => {
      const productsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Product[];
      setProducts(productsData);
    });

    // Fetch Orders
    const qOrders = query(
      collection(db, 'orders'), 
      where('sellerIds', 'array-contains', currentUser.uid),
      orderBy('createdAt', 'desc')
    );
    const unsubscribeOrders = onSnapshot(qOrders, (snapshot) => {
      const ordersData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Order[];
      setOrders(ordersData);
    }, (error) => {
      console.error("Error fetching seller orders:", error);
      if (error.message.includes('index')) {
        const fallbackQ = query(collection(db, 'orders'), where('sellerIds', 'array-contains', currentUser.uid));
        onSnapshot(fallbackQ, (fallbackSnapshot) => {
          const fallbackData = fallbackSnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          })) as Order[];
          fallbackData.sort((a, b) => (b.createdAt?.toMillis() || 0) - (a.createdAt?.toMillis() || 0));
          setOrders(fallbackData);
        });
      }
    });

    return () => {
      unsubscribeProducts();
      unsubscribeOrders();
    };
  }, [currentUser, userRole]);

  if (!currentUser) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-surface text-on-surface p-6">
        <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-6">
          <Package size={32} className="text-primary" />
        </div>
        <h1 className="font-headline font-extrabold text-2xl tracking-tight mb-2 text-center">Seller Dashboard</h1>
        <p className="text-on-surface-variant mb-8 text-center">Login to manage your products and store.</p>
        <button 
          onClick={loginWithGoogle}
          className="bg-primary text-white font-headline font-bold py-4 px-8 rounded-full shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all"
        >
          Login with Google
        </button>
      </div>
    );
  }

  if (userRole !== 'seller' && userRole !== 'admin') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-surface text-on-surface p-6">
        <h1 className="font-headline font-extrabold text-2xl tracking-tight mb-2 text-center text-error">Access Denied</h1>
        <p className="text-on-surface-variant mb-8 text-center">You must be a registered seller to access this dashboard.</p>
        <button 
          onClick={() => navigate('/')}
          className="bg-surface-container-high text-on-surface font-headline font-bold py-4 px-8 rounded-full hover:bg-surface-container-highest transition-all"
        >
          Return Home
        </button>
      </div>
    );
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !currentUser) return;

    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('Image size should be less than 5MB');
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    try {
      const storageRef = ref(storage, `products/${currentUser.uid}/${Date.now()}_${file.name}`);
      const uploadTask = uploadBytesResumable(storageRef, file);

      uploadTask.on(
        'state_changed',
        (snapshot) => {
          const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          setUploadProgress(progress);
        },
        (error) => {
          console.error("Upload failed:", error);
          alert("Failed to upload image.");
          setUploading(false);
        },
        async () => {
          const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
          setCurrentProduct(prev => prev ? { ...prev, imageUrl: downloadURL } : null);
          setUploading(false);
        }
      );
    } catch (error) {
      console.error("Upload error:", error);
      alert("Error starting upload.");
      setUploading(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentProduct?.name || !currentProduct?.price || !currentProduct?.category || !currentProduct?.imageUrl) {
      alert("Please fill in all required fields and upload an image.");
      return;
    }

    try {
      if (isEditing && currentProduct.id) {
        await updateDoc(doc(db, 'products', currentProduct.id), {
          name: currentProduct.name,
          weight: currentProduct.weight || '',
          price: Number(currentProduct.price),
          category: currentProduct.category,
          imageUrl: currentProduct.imageUrl,
        });
      } else {
        await addDoc(collection(db, 'products'), {
          sellerId: currentUser.uid,
          name: currentProduct.name,
          weight: currentProduct.weight || '',
          price: Number(currentProduct.price),
          category: currentProduct.category,
          imageUrl: currentProduct.imageUrl,
          createdAt: serverTimestamp()
        });
      }
      setIsEditing(false);
      setCurrentProduct(null);
    } catch (error) {
      console.error("Error saving product:", error);
      alert("Failed to save product.");
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;
    try {
      await deleteDoc(doc(db, 'products', id));
    } catch (error) {
      console.error("Error deleting product:", error);
      alert("Failed to delete product.");
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), { status: newStatus });
    } catch (error) {
      console.error("Error updating order status:", error);
      alert("Failed to update order status.");
    }
  };

  return (
    <div className="min-h-screen bg-surface text-on-surface pb-20">
      <header className="sticky top-0 z-40 bg-surface/80 backdrop-blur-xl px-6 py-5 border-b border-outline-variant/10 flex justify-between items-center">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/')} className="p-1 hover:bg-surface-container-low rounded-full transition-colors">
            <ArrowLeft size={24} />
          </button>
          <h1 className="font-headline font-extrabold text-xl tracking-tight">Seller Dashboard</h1>
        </div>
        <button 
          onClick={logout}
          className="p-2 text-error hover:bg-error/10 rounded-full transition-colors"
        >
          <LogOut size={20} />
        </button>
      </header>

      <main className="px-6 mt-6 max-w-3xl mx-auto space-y-8">
        {/* User Info */}
        <div className="bg-primary/5 rounded-3xl p-6 flex items-center gap-4 border border-primary/10">
          <img src={currentUser.photoURL || ''} alt="Profile" className="w-16 h-16 rounded-full object-cover" referrerPolicy="no-referrer" />
          <div>
            <h2 className="font-headline font-bold text-lg">{currentUser.displayName}</h2>
            <p className="text-on-surface-variant text-sm">{currentUser.email}</p>
            <span className="inline-block mt-1 px-2 py-0.5 bg-primary/20 text-primary text-[10px] font-bold uppercase tracking-wider rounded-md">
              {userRole}
            </span>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 bg-surface-container-low p-1 rounded-full">
          <button
            onClick={() => setActiveTab('products')}
            className={`flex-1 py-2.5 rounded-full text-sm font-bold transition-all ${activeTab === 'products' ? 'bg-surface shadow-sm text-primary' : 'text-on-surface-variant hover:text-on-surface'}`}
          >
            Products
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={`flex-1 py-2.5 rounded-full text-sm font-bold transition-all ${activeTab === 'orders' ? 'bg-surface shadow-sm text-primary' : 'text-on-surface-variant hover:text-on-surface'}`}
          >
            Orders
          </button>
        </div>

        {activeTab === 'products' && (
          <div className="space-y-6">
            {/* Product Management */}
            <div className="flex justify-between items-center">
              <h2 className="font-headline font-bold text-xl">My Products</h2>
              <button 
                onClick={() => {
                  setIsEditing(false);
                  setCurrentProduct({ name: '', price: 0, category: '', imageUrl: '', weight: '' });
                }}
                className="bg-primary text-white px-4 py-2 rounded-full font-bold text-sm flex items-center gap-2 hover:bg-primary/90 transition-colors"
              >
                <Plus size={16} />
                Add Product
              </button>
            </div>

            {/* Add/Edit Form */}
            <AnimatePresence>
              {currentProduct !== null && (
                <motion.form 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  onSubmit={handleSaveProduct}
                  className="bg-surface-container-lowest rounded-3xl p-6 shadow-sm border border-outline-variant/20 space-y-4 overflow-hidden"
                >
                  <h3 className="font-headline font-bold text-lg">{isEditing ? 'Edit Product' : 'Add New Product'}</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">Product Name</label>
                      <input 
                        type="text" 
                        required
                        value={currentProduct.name || ''}
                        onChange={e => setCurrentProduct({...currentProduct, name: e.target.value})}
                        className="w-full bg-surface-container-low rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                        placeholder="e.g., Basmati Rice"
                      />
                    </div>
                    
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">Price (PLN)</label>
                      <input 
                        type="number" 
                        step="0.01"
                        required
                        value={currentProduct.price || ''}
                        onChange={e => setCurrentProduct({...currentProduct, price: Number(e.target.value)})}
                        className="w-full bg-surface-container-low rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                        placeholder="0.00"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">Category</label>
                      <select 
                        required
                        value={currentProduct.category || ''}
                        onChange={e => setCurrentProduct({...currentProduct, category: e.target.value})}
                        className="w-full bg-surface-container-low rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                      >
                        <option value="">Select Category</option>
                        <option value="Spices">Spices</option>
                        <option value="Rice/Grains">Rice/Grains</option>
                        <option value="Snacks">Snacks</option>
                        <option value="Sweets">Sweets</option>
                        <option value="Frozen">Frozen</option>
                        <option value="Pickles">Pickles</option>
                        <option value="Pooja Needs">Pooja Needs</option>
                        <option value="Tea/Coffee">Tea/Coffee</option>
                        <option value="Dairy">Dairy</option>
                        <option value="Groceries">Groceries</option>
                        <option value="Beverages">Beverages</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">Weight/Quantity</label>
                      <input 
                        type="text" 
                        value={currentProduct.weight || ''}
                        onChange={e => setCurrentProduct({...currentProduct, weight: e.target.value})}
                        className="w-full bg-surface-container-low rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                        placeholder="e.g., 1kg, 500g"
                      />
                    </div>

                    <div className="space-y-2 md:col-span-2">
                      <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">Product Image</label>
                      
                      <div className="flex items-center gap-4">
                        {currentProduct.imageUrl ? (
                          <div className="relative w-24 h-24 rounded-xl overflow-hidden bg-surface-container border border-outline-variant/20">
                            <img 
                              src={currentProduct.imageUrl} 
                              alt="Preview" 
                              className="w-full h-full object-cover"
                              referrerPolicy="no-referrer"
                            />
                            <button
                              type="button"
                              onClick={() => setCurrentProduct({...currentProduct, imageUrl: ''})}
                              className="absolute top-1 right-1 bg-black/50 text-white p-1 rounded-full hover:bg-black/70 transition-colors"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        ) : (
                          <div 
                            onClick={() => fileInputRef.current?.click()}
                            className="w-24 h-24 rounded-xl bg-surface-container-low border-2 border-dashed border-outline-variant/50 flex flex-col items-center justify-center cursor-pointer hover:bg-surface-container transition-colors"
                          >
                            <ImageIcon size={24} className="text-on-surface-variant mb-1" />
                            <span className="text-[10px] font-bold text-on-surface-variant">Upload</span>
                          </div>
                        )}

                        <div className="flex-1">
                          <input 
                            type="file"
                            ref={fileInputRef}
                            onChange={handleImageUpload}
                            accept="image/*"
                            className="hidden"
                          />
                          <div className="flex flex-col gap-2">
                            <button
                              type="button"
                              onClick={() => fileInputRef.current?.click()}
                              disabled={uploading}
                              className="flex items-center justify-center gap-2 bg-surface-container-high text-on-surface px-4 py-2.5 rounded-xl font-bold text-sm hover:bg-surface-container-highest transition-colors disabled:opacity-50"
                            >
                              <Upload size={16} />
                              {uploading ? 'Uploading...' : 'Choose Image'}
                            </button>
                            
                            {/* URL Fallback */}
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-on-surface-variant font-medium">or</span>
                              <input 
                                type="url" 
                                value={currentProduct.imageUrl || ''}
                                onChange={e => setCurrentProduct({...currentProduct, imageUrl: e.target.value})}
                                className="flex-1 bg-surface-container-low rounded-xl px-3 py-2 text-xs focus:ring-2 focus:ring-primary/20 outline-none"
                                placeholder="Paste image URL..."
                                disabled={uploading}
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      {uploading && (
                        <div className="w-full bg-surface-container-high rounded-full h-1.5 mt-2 overflow-hidden">
                          <div 
                            className="bg-primary h-1.5 rounded-full transition-all duration-300"
                            style={{ width: `${uploadProgress}%` }}
                          ></div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 pt-4">
                    <button 
                      type="button"
                      onClick={() => setCurrentProduct(null)}
                      className="px-6 py-2.5 rounded-full font-bold text-sm text-on-surface-variant hover:bg-surface-container-low transition-colors"
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit"
                      disabled={uploading}
                      className="px-6 py-2.5 bg-primary text-white rounded-full font-bold text-sm hover:bg-primary/90 transition-colors shadow-sm disabled:opacity-50"
                    >
                      {isEditing ? 'Update Product' : 'Save Product'}
                    </button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>

            {/* Product List */}
            <div className="space-y-4">
              {products.length === 0 ? (
                <div className="text-center py-12 bg-surface-container-lowest rounded-3xl border border-outline-variant/10">
                  <Package size={48} className="mx-auto text-outline-variant mb-4" />
                  <p className="text-on-surface-variant font-medium">You haven't listed any products yet.</p>
                </div>
              ) : (
                products.map(product => (
                  <div key={product.id} className="bg-surface-container-lowest p-4 rounded-2xl shadow-sm border border-outline-variant/10 flex items-center gap-4">
                    <img src={product.imageUrl} alt={product.name} className="w-16 h-16 rounded-xl object-cover bg-surface-container" referrerPolicy="no-referrer" />
                    <div className="flex-1">
                      <h3 className="font-headline font-bold text-sm">{product.name}</h3>
                      <p className="text-xs text-on-surface-variant">{product.category} • {product.weight}</p>
                      <p className="font-bold text-primary mt-1">{product.price.toFixed(2)} PLN</p>
                    </div>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => {
                          setCurrentProduct(product);
                          setIsEditing(true);
                        }}
                        className="p-2 text-on-surface-variant hover:text-primary hover:bg-primary/10 rounded-full transition-colors"
                      >
                        <Edit2 size={18} />
                      </button>
                      <button 
                        onClick={() => handleDeleteProduct(product.id)}
                        className="p-2 text-on-surface-variant hover:text-error hover:bg-error/10 rounded-full transition-colors"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="space-y-4">
            <h2 className="font-headline font-bold text-xl mb-4">Store Orders</h2>
            {orders.length === 0 ? (
              <div className="text-center py-12 bg-surface-container-lowest rounded-3xl border border-outline-variant/10">
                <ShoppingBag size={48} className="mx-auto text-outline-variant mb-4" />
                <p className="text-on-surface-variant font-medium">No orders received yet.</p>
              </div>
            ) : (
              orders.map(order => {
                const items: CartItem[] = JSON.parse(order.items || '[]');
                // Filter items to only show those belonging to this seller
                const sellerItems = items.filter(item => item.sellerId === currentUser.uid);
                const sellerTotal = sellerItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
                const StatusIcon = STATUS_CONFIG[order.status].icon;

                if (sellerItems.length === 0) return null;

                return (
                  <div key={order.id} className="bg-surface-container-lowest rounded-3xl p-5 shadow-sm border border-outline-variant/10">
                    <div className="flex justify-between items-start mb-4 pb-4 border-b border-outline-variant/10">
                      <div>
                        <p className="text-xs text-on-surface-variant font-bold uppercase tracking-wider mb-1">Order #{order.id.slice(-6).toUpperCase()}</p>
                        <p className="text-sm font-medium">
                          {order.createdAt?.toDate ? order.createdAt.toDate().toLocaleDateString() : 'Just now'}
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <select
                          value={order.status}
                          onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value)}
                          className={`text-xs font-bold px-3 py-1.5 rounded-full outline-none cursor-pointer appearance-none text-center ${STATUS_CONFIG[order.status].bg} ${STATUS_CONFIG[order.status].color}`}
                        >
                          <option value="pending">Pending</option>
                          <option value="processing">Processing</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </div>
                    </div>
                    
                    <div className="space-y-3 mb-4">
                      {sellerItems.map((item, idx) => (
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
                      <span className="font-bold text-on-surface-variant">Your Share</span>
                      <span className="font-headline font-bold text-lg text-primary">{sellerTotal.toFixed(2)} PLN</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </main>
    </div>
  );
}
