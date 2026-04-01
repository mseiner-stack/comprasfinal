import { useState, useMemo } from "react";
import { initialProducts, Product } from "./lib/data";
import Inventory from "./components/Inventory";
import ShoppingList from "./components/ShoppingList";
import { ClipboardList, ShoppingCart } from "lucide-react";
import { Toaster } from "@/components/ui/toaster";

function App() {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [activeTab, setActiveTab] = useState<"inventory" | "shopping">("inventory");
  
  // Shopping list items state
  const [purchasedIds, setPurchasedIds] = useState<Set<string>>(new Set());
  const [unavailableIds, setUnavailableIds] = useState<Set<string>>(new Set());

  const handleUpdateStock = (id: string, newStock: number) => {
    setProducts(products.map(p => 
      p.id === id ? { ...p, currentStock: Math.max(0, newStock) } : p
    ));
    
    // If we update stock, we might need to reset its shopping status
    if (purchasedIds.has(id) || unavailableIds.has(id)) {
      setPurchasedIds(prev => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
      setUnavailableIds(prev => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  const handleTogglePurchased = (id: string) => {
    setPurchasedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
        // Remove from unavailable if marked purchased
        setUnavailableIds(unav => {
          const newUnav = new Set(unav);
          newUnav.delete(id);
          return newUnav;
        });
      }
      return next;
    });
  };

  const handleToggleUnavailable = (id: string) => {
    setUnavailableIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
        // Remove from purchased if marked unavailable
        setPurchasedIds(purch => {
          const newPurch = new Set(purch);
          newPurch.delete(id);
          return newPurch;
        });
      }
      return next;
    });
  };

  return (
    <div className="flex flex-col h-screen max-h-screen bg-gray-50 overflow-hidden font-sans">
      {/* Header */}
      <header className="pt-12 pb-4 px-6 bg-white border-b border-gray-200 z-10 shrink-0 shadow-sm">
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">
          {activeTab === "inventory" ? "Inventory" : "Shopping List"}
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          {activeTab === "inventory" 
            ? "Update your current stock levels" 
            : "Items below minimum stock"}
        </p>
        <div className="mt-4">
          <a 
            href="/shopping-list-app.zip" 
            download="shopping-list-app.zip"
            className="inline-flex items-center justify-center bg-gray-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-800 active:scale-95 transition-all shadow-sm"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinelinejoin="round" className="mr-2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" x2="12" y1="15" y2="3"></line></svg>
            Download App Source Code (ZIP)
          </a>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-hidden relative">
        {activeTab === "inventory" ? (
          <Inventory 
            products={products} 
            onUpdateStock={handleUpdateStock} 
          />
        ) : (
          <ShoppingList 
            products={products}
            purchasedIds={purchasedIds}
            unavailableIds={unavailableIds}
            onTogglePurchased={handleTogglePurchased}
            onToggleUnavailable={handleToggleUnavailable}
          />
        )}
      </main>

      {/* iOS Style Bottom Tab Bar */}
      <nav className="shrink-0 bg-white/80 backdrop-blur-md border-t border-gray-200 pb-safe pt-2 px-6 flex justify-around items-center h-20 pb-6 z-20">
        <button 
          onClick={() => setActiveTab("inventory")}
          className={`flex flex-col items-center justify-center w-20 transition-colors ${
            activeTab === "inventory" ? "text-blue-600" : "text-gray-400"
          }`}
          data-testid="tab-inventory"
        >
          <ClipboardList className="w-6 h-6 mb-1" strokeWidth={activeTab === "inventory" ? 2.5 : 2} />
          <span className="text-[10px] font-medium">Inventory</span>
        </button>
        
        <button 
          onClick={() => setActiveTab("shopping")}
          className={`flex flex-col items-center justify-center w-20 transition-colors ${
            activeTab === "shopping" ? "text-blue-600" : "text-gray-400"
          }`}
          data-testid="tab-shopping"
        >
          <div className="relative">
            <ShoppingCart className="w-6 h-6 mb-1" strokeWidth={activeTab === "shopping" ? 2.5 : 2} />
            {/* Badge for items to buy */}
            {products.filter(p => p.currentStock < p.minStock).length > 0 && (
              <div className="absolute -top-1 -right-2 bg-red-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full min-w-[16px] text-center border-2 border-white">
                {products.filter(p => p.currentStock < p.minStock).length}
              </div>
            )}
          </div>
          <span className="text-[10px] font-medium">Shop</span>
        </button>
      </nav>
      <Toaster />
    </div>
  );
}

export default App;
