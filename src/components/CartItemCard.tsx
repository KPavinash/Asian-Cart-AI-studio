import { Minus, Plus, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { CartItem } from "../types";

interface CartItemCardProps {
  item: CartItem;
  onUpdateQuantity: (id: string, delta: number) => void;
  onRemove: (id: string) => void;
}

export function CartItemCard({ item, onUpdateQuantity, onRemove }: CartItemCardProps) {
  const navigate = useNavigate();

  return (
    <div className="bg-surface-container-lowest rounded-2xl p-4 flex gap-4 shadow-sm w-full">
      <div 
        className="w-24 h-24 bg-surface-container rounded-xl overflow-hidden flex-shrink-0 cursor-pointer"
        onClick={() => navigate(`/product/${item.id}`)}
      >
        <img 
          src={item.imageUrl} 
          alt={item.name} 
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
      </div>
      
      <div className="flex flex-col justify-between flex-grow">
        <div>
          <div className="flex justify-between items-start">
            <h3 
              className="font-headline font-bold text-base leading-tight text-on-surface cursor-pointer hover:text-primary transition-colors"
              onClick={() => navigate(`/product/${item.id}`)}
            >
              {item.name} ({item.weight})
            </h3>
            <button 
              onClick={() => onRemove(item.id)}
              className="text-outline hover:text-primary transition-colors"
            >
              <X size={18} />
            </button>
          </div>
          <p className="text-on-surface-variant text-xs mt-1">
            from <span className="font-semibold text-primary">{item.vendor}</span>
          </p>
        </div>
        
        <div className="flex justify-between items-center mt-2">
          <p className="font-headline font-bold text-lg">
            {item.price.toFixed(2)} PLN
          </p>
          
          <div className="flex items-center bg-surface-container-low rounded-full p-1">
            <button 
              onClick={() => onUpdateQuantity(item.id, -1)}
              disabled={item.quantity <= 1}
              className="w-8 h-8 flex items-center justify-center hover:bg-surface-container-high rounded-full transition-colors disabled:opacity-30"
            >
              <Minus size={14} />
            </button>
            <span className="px-3 font-bold text-sm min-w-[2rem] text-center">
              {item.quantity}
            </span>
            <button 
              onClick={() => onUpdateQuantity(item.id, 1)}
              className="w-8 h-8 flex items-center justify-center hover:bg-surface-container-high rounded-full transition-colors"
            >
              <Plus size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
