import { motion } from "motion/react";
import { useNavigate } from "react-router-dom";
import { Category } from "../types";

interface CategoryItemProps {
  category: Category;
}

export function CategoryItem({ category }: CategoryItemProps) {
  const navigate = useNavigate();

  return (
    <motion.div 
      whileTap={{ scale: 0.95 }}
      onClick={() => navigate('/shop', { state: { category: category.name } })}
      className="flex flex-col items-center gap-2 cursor-pointer"
    >
      <div className="w-16 h-16 bg-surface-container rounded-full flex items-center justify-center shadow-sm hover:bg-surface-container-high transition-colors">
        <span className="material-symbols-outlined text-primary text-2xl">
          {category.icon}
        </span>
      </div>
      <span className="font-headline text-[10px] font-bold text-on-surface text-center">
        {category.name}
      </span>
    </motion.div>
  );
}
