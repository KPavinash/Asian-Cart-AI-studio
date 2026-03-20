import { ArrowLeft, CreditCard } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function PaymentsPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen pb-40 bg-surface text-on-surface">
      <header className="sticky top-0 z-50 bg-surface/80 backdrop-blur-xl">
        <div className="flex justify-between items-center px-6 py-5 max-w-2xl mx-auto">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => navigate(-1)}
              className="p-1 hover:bg-surface-container-low rounded-full transition-colors"
            >
              <ArrowLeft size={24} />
            </button>
            <h1 className="font-headline font-bold tracking-tight text-xl">Payment Methods</h1>
          </div>
        </div>
      </header>

      <main className="px-6 mt-4 space-y-6 max-w-2xl mx-auto text-center py-12">
        <div className="w-20 h-20 bg-surface-container rounded-full flex items-center justify-center mx-auto mb-4">
          <CreditCard size={32} className="text-outline" />
        </div>
        <p className="text-on-surface-variant font-medium">No saved payment methods</p>
      </main>
    </div>
  );
}
