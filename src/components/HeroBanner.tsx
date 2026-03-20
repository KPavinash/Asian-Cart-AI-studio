import { motion } from "motion/react";

export function HeroBanner() {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className="relative w-full h-48 bg-primary rounded-[2.5rem] overflow-hidden shadow-xl shadow-primary/20"
    >
      {/* Background Image with Overlay */}
      <img 
        src="https://picsum.photos/seed/spices/800/400" 
        alt="Diwali Spice Mix" 
        className="w-full h-full object-cover opacity-40"
        referrerPolicy="no-referrer"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-primary/80 to-transparent" />
      
      {/* Content */}
      <div className="absolute inset-0 p-8 flex flex-col justify-center gap-2">
        <div className="bg-secondary-container text-secondary-fixed-dim px-3 py-1 rounded-full w-fit">
          <span className="text-[10px] font-extrabold uppercase tracking-widest">Festive Offer</span>
        </div>
        <h2 className="font-headline font-extrabold text-3xl text-white leading-tight">
          Diwali Spice Mix
        </h2>
        <p className="text-white/90 text-sm font-medium">
          Flat 25% Off on all spices
        </p>
        <motion.button 
          whileTap={{ scale: 0.95 }}
          className="mt-2 bg-white text-primary font-headline font-bold px-6 py-2.5 rounded-full w-fit text-sm shadow-lg active:bg-white/90 transition-all"
        >
          Shop Now
        </motion.button>
      </div>
      
      {/* Carousel Indicators */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5">
        <div className="w-6 h-1.5 bg-white rounded-full" />
        <div className="w-1.5 h-1.5 bg-white/40 rounded-full" />
        <div className="w-1.5 h-1.5 bg-white/40 rounded-full" />
      </div>
    </motion.div>
  );
}
