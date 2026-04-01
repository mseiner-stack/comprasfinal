import { useMemo, useState } from "react";
import { Product } from "../lib/data";
import { Search, Minus, Plus } from "lucide-react";

interface InventoryProps {
  products: Product[];
  onUpdateStock: (id: string, newStock: number) => void;
}

export default function Inventory({ products, onUpdateStock }: InventoryProps) {
  const [searchTerm, setSearchTerm] = useState("");

  const categories = useMemo(() => {
    const filtered = products.filter(p => 
      p.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
    
    const grouped = filtered.reduce((acc, product) => {
      if (!acc[product.category]) {
        acc[product.category] = [];
      }
      acc[product.category].push(product);
      return acc;
    }, {} as Record<string, Product[]>);

    return Object.entries(grouped).sort(([a], [b]) => a.localeCompare(b));
  }, [products, searchTerm]);

  return (
    <div className="h-full flex flex-col bg-gray-50">
      <div className="px-4 py-3 bg-white border-b border-gray-100 shadow-sm shrink-0 z-10">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search products..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-gray-100 border-none rounded-xl py-2 pl-10 pr-4 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
            data-testid="input-search-inventory"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto overflow-x-hidden p-4 space-y-6 pb-24">
        {categories.length === 0 ? (
          <div className="text-center py-10 text-gray-400">
            <p>No products found</p>
          </div>
        ) : (
          categories.map(([category, items]) => (
            <div key={category} className="space-y-3">
              <h2 className="text-sm font-semibold text-gray-800 uppercase tracking-wider pl-1">
                {category}
              </h2>
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden divide-y divide-gray-50">
                {items.map(product => (
                  <div key={product.id} className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                    <div className="flex-1 pr-4">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-gray-900" data-testid={`text-product-${product.id}`}>
                          {product.name}
                        </span>
                        {product.isAvinka && (
                          <span className="text-[10px] font-bold bg-orange-100 text-orange-700 px-1.5 py-0.5 rounded uppercase">
                            Avinka
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-gray-500 mt-0.5">
                        Min stock: {product.minStock} {product.unit}
                      </div>
                    </div>
                    
                    <div className="flex flex-col items-end gap-1">
                      <div className="flex items-center gap-3 bg-gray-100 rounded-lg p-1">
                        <button
                          onClick={() => onUpdateStock(product.id, product.currentStock - 1)}
                          disabled={product.currentStock <= 0}
                          className="w-8 h-8 flex items-center justify-center rounded-md bg-white text-gray-600 shadow-sm active:scale-95 transition-transform disabled:opacity-50 disabled:active:scale-100"
                          data-testid={`btn-decrease-${product.id}`}
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        
                        <span className="w-8 text-center font-semibold text-gray-900 tabular-nums">
                          {product.currentStock}
                        </span>
                        
                        <button
                          onClick={() => onUpdateStock(product.id, product.currentStock + 1)}
                          className="w-8 h-8 flex items-center justify-center rounded-md bg-white text-blue-600 shadow-sm active:scale-95 transition-transform"
                          data-testid={`btn-increase-${product.id}`}
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                      <span className="text-[10px] text-gray-400 font-medium pr-1">
                        {product.unit}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
