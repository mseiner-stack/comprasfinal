import { useMemo } from "react";
import { Product } from "../lib/data";
import { CheckCircle2, XCircle, AlertCircle, ShoppingBag, Download } from "lucide-react";
import { exportShoppingListPDF } from "../lib/pdf-export";

interface ShoppingListProps {
  products: Product[];
  purchasedIds: Set<string>;
  unavailableIds: Set<string>;
  onTogglePurchased: (id: string) => void;
  onToggleUnavailable: (id: string) => void;
}

export default function ShoppingList({ 
  products, 
  purchasedIds, 
  unavailableIds,
  onTogglePurchased,
  onToggleUnavailable
}: ShoppingListProps) {
  
  const toBuy = useMemo(() => {
    return products.filter(p => p.currentStock < p.minStock);
  }, [products]);

  const { avinka, supermarket } = useMemo(() => {
    const avinkaList: Product[] = [];
    const superList: Product[] = [];
    
    toBuy.forEach(p => {
      if (p.isAvinka) avinkaList.push(p);
      else superList.push(p);
    });
    
    return { avinka: avinkaList, supermarket: superList };
  }, [toBuy]);

  const renderSection = (title: string, items: Product[], colorClass: string) => {
    if (items.length === 0) return null;

    const completedCount = items.filter(i => purchasedIds.has(i.id) || unavailableIds.has(i.id)).length;
    const progress = Math.round((completedCount / items.length) * 100);

    return (
      <div className="mb-8">
        <div className="flex items-center justify-between mb-3 px-1">
          <h2 className={`font-bold text-lg flex items-center gap-2 ${colorClass}`}>
            <ShoppingBag className="w-5 h-5" />
            {title}
          </h2>
          <span className="text-xs font-medium text-gray-500 bg-gray-200 px-2 py-1 rounded-full">
            {completedCount}/{items.length}
          </span>
        </div>
        
        {/* Progress bar */}
        <div className="h-1.5 w-full bg-gray-200 rounded-full mb-4 overflow-hidden">
          <div 
            className={`h-full rounded-full transition-all duration-500 ${colorClass.replace('text-', 'bg-')}`}
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden divide-y divide-gray-50">
          {items.map(item => {
            const isPurchased = purchasedIds.has(item.id);
            const isUnavailable = unavailableIds.has(item.id);
            const amountToBuy = item.minStock - item.currentStock;

            return (
              <div 
                key={item.id} 
                className={`p-4 flex flex-col gap-3 transition-colors ${
                  isPurchased ? 'bg-green-50/50' : isUnavailable ? 'bg-red-50/50' : 'hover:bg-gray-50'
                }`}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className={`font-medium ${isPurchased || isUnavailable ? 'text-gray-500 line-through' : 'text-gray-900'}`}>
                      {item.name}
                    </h3>
                    <p className="text-xs text-gray-500 mt-1">
                      Buy: <span className="font-semibold text-gray-800">{amountToBuy} {item.unit}</span> 
                      <span className="mx-1.5 text-gray-300">|</span> 
                      Have: {item.currentStock} {item.unit}
                    </p>
                  </div>
                </div>
                
                <div className="flex gap-2 w-full pt-2">
                  <button
                    onClick={() => onTogglePurchased(item.id)}
                    className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-sm font-medium transition-all active:scale-95 ${
                      isPurchased 
                        ? 'bg-green-500 text-white shadow-md shadow-green-500/20' 
                        : 'bg-gray-100 text-gray-600 hover:bg-green-50 hover:text-green-600'
                    }`}
                    data-testid={`btn-buy-${item.id}`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {isPurchased ? 'Got it' : 'Mark Bought'}
                  </button>
                  
                  <button
                    onClick={() => onToggleUnavailable(item.id)}
                    className={`px-4 flex items-center justify-center rounded-xl transition-all active:scale-95 ${
                      isUnavailable 
                        ? 'bg-red-500 text-white shadow-md shadow-red-500/20' 
                        : 'bg-gray-100 text-gray-400 hover:bg-red-50 hover:text-red-500'
                    }`}
                    data-testid={`btn-unavailable-${item.id}`}
                    title="Not available"
                  >
                    {isUnavailable ? <AlertCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  if (toBuy.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-6 text-center">
        <div className="w-24 h-24 bg-green-100 text-green-500 rounded-full flex items-center justify-center mb-6 shadow-sm">
          <CheckCircle2 className="w-12 h-12" />
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">All Stocked Up!</h2>
        <p className="text-gray-500 max-w-[250px]">
          You have enough of everything right now. Check back next Wednesday!
        </p>
      </div>
    );
  }

  const handleExportPDF = () => {
    exportShoppingListPDF(supermarket, avinka, purchasedIds, unavailableIds);
  };

  return (
    <div className="h-full flex flex-col bg-gray-50">
      <div className="flex-1 overflow-y-auto p-4 pb-24 space-y-2">
        {/* Summary Card */}
        <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4 mb-6 shadow-sm flex items-center justify-between">
          <div>
            <h3 className="text-blue-900 font-semibold mb-1">Weekly Summary</h3>
            <p className="text-blue-700 text-sm">
              You need to buy <span className="font-bold">{toBuy.length}</span> items across {supermarket.length > 0 && avinka.length > 0 ? 'both stores' : supermarket.length > 0 ? 'the supermarket' : 'Avinka'}.
            </p>
          </div>
          <button
            onClick={handleExportPDF}
            className="ml-4 p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 active:scale-95 transition-all shadow-md flex items-center gap-2 text-sm font-medium whitespace-nowrap"
            data-testid="btn-export-pdf"
            title="Export as PDF"
          >
            <Download className="w-4 h-4" />
            PDF
          </button>
        </div>

        {renderSection("Supermarket", supermarket, "text-blue-600")}
        {renderSection("Avinka Store", avinka, "text-orange-600")}
      </div>
    </div>
  );
}
