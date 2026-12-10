
import {
  Waves,
  Mountain,
  Trees,
  Flame,
  House,
  Building2,
} from "lucide-react";

const categories = [
  { name: "All stays", icon: House },
  { name: "Beachfront", icon: Waves },
  { name: "Mountains", icon: Mountain },
  { name: "Countryside", icon: Trees },
  { name: "Trending", icon: Flame },
  { name: "Cabins", icon: House },
  { name: "Lakefront", icon: Building2 },
];

function CategoryBar({ activeCategory, onCategoryChange }) {
  return (
    <div className="category-bar">
      {categories.map((category) => {
        const Icon = category.icon;

        return (
          <button
            type="button"
            key={category.name}
            className={`category-item ${
              activeCategory === category.name ? "active" : ""
            }`}
            onClick={() => onCategoryChange(category.name)}
          >
            <Icon size={24} strokeWidth={1.6} />
            <span>{category.name}</span>
          </button>
        );
      })}
    </div>
  );
}

export default CategoryBar;
