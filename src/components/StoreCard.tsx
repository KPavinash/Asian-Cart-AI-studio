import { Star, MapPin } from "lucide-react";
import { motion } from "motion/react";
import { Store } from "../types";

interface StoreCardProps {
  store: Store;
}

export function StoreCard({ store }: StoreCardProps) {
  return (
    <motion.div 
      whileTap={{ scale: 0.98 }}
      className="bg-surface-container-lowest rounded-3xl p-4 flex items-center gap-4 shadow-sm cursor-pointer hover:shadow-md transition-all"
    >
      <div className="w-16 h-16 bg-surface-container rounded-full overflow-hidden flex-shrink-0 border-2 border-surface-container-high">
        <img 
          src={store.imageUrl} 
          alt={store.name} 
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
      </div>
      
      <div className="flex-grow">
        <div className="flex justify-between items-center">
          <h3 className="font-headline font-bold text-base text-on-surface">
            {store.name}
          </h3>
          <div className="bg-tertiary-container/10 text-tertiary px-2 py-0.5 rounded-full flex items-center gap-1">
            <Star size={12} fill="currentColor" />
            <span className="text-[10px] font-bold">{store.rating}</span>
          </div>
        </div>
        <div className="flex items-center gap-1 mt-1 text-on-surface-variant">
          <MapPin size={12} />
          <span className="text-[10px] font-medium">{store.location}</span>
        </div>
      </div>
    </motion.div>
  );
}
