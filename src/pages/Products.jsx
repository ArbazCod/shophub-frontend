import { useEffect, useState, useCallback, useMemo } from "react";
import API from "../api/axios";
import { Link } from "react-router-dom";
import { 
  Search, 
  SlidersHorizontal, 
  X, 
  Filter, 
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Star,
  IndianRupee,
  Loader
} from "lucide-react";

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Pagination state
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalProducts: 0,
    limit: 12
  });

  // Filters state
  const [filters, setFilters] = useState({
    search: "",
    category: "",
    minPrice: "",
    maxPrice: "",
    sort: "",
    rating: "" // New rating filter
  });

  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [activeFiltersCount, setActiveFiltersCount] = useState(0);
  const [debouncedSearch, setDebouncedSearch] = useState("");

  // Categories with icons and counts
  const categories = [
    { value: "", label: "All Categories", icon: "📦" },
    { value: "electronics", label: "Electronics", icon: "📱" },
    { value: "fashion", label: "Fashion", icon: "👕" },
    { value: "home", label: "Home & Living", icon: "🏠" },
    { value: "books", label: "Books", icon: "📚" },
    { value: "sports", label: "Sports", icon: "⚽" }
  ];

  // Rating options
  const ratingOptions = [
    { value: "", label: "Any Rating", stars: 0 },
    { value: "4", label: "4★ & above", stars: 4 },
    { value: "3", label: "3★ & above", stars: 3 },
    { value: "2", label: "2★ & above", stars: 2 },
    { value: "1", label: "1★ & above", stars: 1 }
  ];

  const sortOptions = [
    { value: "", label: "Sort by" },
    { value: "price_asc", label: "Price: Low to High" },
    { value: "price_desc", label: "Price: High to Low" },
    { value: "rating_desc", label: "Top Rated" },
    { value: "newest", label: "Newest First" },
    { value: "name_asc", label: "Name: A to Z" }
  ];

  // Debounce search effect
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setDebouncedSearch(filters.search);
      // Reset to first page when search changes
      setPagination(prev => ({ ...prev, currentPage: 1 }));
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [filters.search]);

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const { data } = await API.get("/products", {
        params: {
          search: debouncedSearch,
          category: filters.category,
          minPrice: filters.minPrice,
          maxPrice: filters.maxPrice,
          sort: filters.sort,
          rating: filters.rating,
          page: pagination.currentPage,
          limit: pagination.limit
        }
      });
      
      setProducts(data.products || []);
      setPagination(prev => ({
        ...prev,
        totalPages: data.totalPages || 1,
        totalProducts: data.totalProducts || data.products?.length || 0
      }));
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch products");
      console.error("Error fetching products:", err);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, filters.category, filters.minPrice, filters.maxPrice, 
      filters.sort, filters.rating, pagination.currentPage, pagination.limit]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Count active filters
  useEffect(() => {
    const count = Object.entries(filters).filter(([key, value]) => {
      if (key === 'search') return value && value.trim() !== "";
      if (key === 'category') return value && value !== "";
      if (key === 'sort') return value && value !== "";
      if (key === 'rating') return value && value !== "";
      if (key === 'minPrice') return value && value !== "";
      if (key === 'maxPrice') return value && value !== "";
      return false;
    }).length;
    
    setActiveFiltersCount(count);
  }, [filters]);

  const updateFilter = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    // Reset to first page when filters change
    setPagination(prev => ({ ...prev, currentPage: 1 }));
  };

  const clearAllFilters = () => {
    setFilters({
      search: "",
      category: "",
      minPrice: "",
      maxPrice: "",
      sort: "",
      rating: ""
    });
    setPagination(prev => ({ ...prev, currentPage: 1 }));
  };

  const handlePriceChange = (type, value) => {
    if (value === "" || /^\d+$/.test(value)) {
      updateFilter(type, value);
    }
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= pagination.totalPages) {
      setPagination(prev => ({ ...prev, currentPage: newPage }));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Pagination UI component
  const Pagination = () => {
    const { currentPage, totalPages, totalProducts, limit } = pagination;
    const startItem = (currentPage - 1) * limit + 1;
    const endItem = Math.min(currentPage * limit, totalProducts);
    
    const getPageNumbers = () => {
      const delta = 2;
      const range = [];
      const rangeWithDots = [];
      let l;
      
      for (let i = 1; i <= totalPages; i++) {
        if (i === 1 || i === totalPages || (i >= currentPage - delta && i <= currentPage + delta)) {
          range.push(i);
        }
      }
      
      range.forEach((i) => {
        if (l) {
          if (i - l === 2) {
            rangeWithDots.push(l + 1);
          } else if (i - l !== 1) {
            rangeWithDots.push('...');
          }
        }
        rangeWithDots.push(i);
        l = i;
      });
      
      return rangeWithDots;
    };
    
    if (totalPages <= 1) return null;
    
    return (
      <div className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="text-sm text-gray-600">
          Showing {startItem} to {endItem} of {totalProducts} products
        </div>
        
        <div className="flex items-center gap-2">
          <button
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="p-2 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition"
            aria-label="Previous page"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          
          {getPageNumbers().map((page, index) => (
            page === '...' ? (
              <span key={`dots-${index}`} className="px-3 py-2 text-gray-500">
                ...
              </span>
            ) : (
              <button
                key={page}
                onClick={() => handlePageChange(page)}
                className={`min-w-[40px] h-10 px-3 rounded-lg transition ${
                  currentPage === page
                    ? 'bg-black text-white'
                    : 'border border-gray-300 hover:bg-gray-50'
                }`}
              >
                {page}
              </button>
            )
          ))}
          
          <button
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="p-2 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition"
            aria-label="Next page"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    );
  };

  // Star Rating Component
  const StarRating = ({ rating, size = "sm", showNumber = false }) => {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    const stars = [];
    
    for (let i = 1; i <= 5; i++) {
      if (i <= fullStars) {
        stars.push(<Star key={i} className={`fill-current text-yellow-400 ${size === 'sm' ? 'w-4 h-4' : 'w-5 h-5'}`} />);
      } else if (i === fullStars + 1 && hasHalfStar) {
        stars.push(
          <div key={i} className="relative">
            <Star className={`text-gray-300 ${size === 'sm' ? 'w-4 h-4' : 'w-5 h-5'}`} />
            <div className="absolute inset-0 overflow-hidden w-1/2">
              <Star className={`fill-current text-yellow-400 ${size === 'sm' ? 'w-4 h-4' : 'w-5 h-5'}`} />
            </div>
          </div>
        );
      } else {
        stars.push(<Star key={i} className={`text-gray-300 ${size === 'sm' ? 'w-4 h-4' : 'w-5 h-5'}`} />);
      }
    }
    
    return (
      <div className="flex items-center gap-1">
        <div className="flex">{stars}</div>
        {showNumber && rating > 0 && (
          <span className="text-sm text-gray-600 ml-1">{rating.toFixed(1)}</span>
        )}
      </div>
    );
  };

  const FilterSection = ({ onClose }) => (
    <div className="space-y-6">
      
      <div className="flex items-center justify-between pb-4 border-b">
        <div className="flex items-center gap-2">
          <Filter className="w-5 h-5" />
          <h3 className="font-semibold text-lg">Filters</h3>
          {activeFiltersCount > 0 && (
            <span className="bg-black text-white text-xs px-2 py-1 rounded-full">
              {activeFiltersCount}
            </span>
          )}
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition"
            aria-label="Close filters"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Category
        </label>
        <div className="space-y-2">
          {categories.map(cat => (
            <label
              key={cat.value}
              className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 cursor-pointer transition"
            >
              <input
                type="radio"
                name="category"
                value={cat.value}
                checked={filters.category === cat.value}
                onChange={(e) => updateFilter("category", e.target.value)}
                className="w-4 h-4 text-black focus:ring-black"
              />
              <span className="text-sm">{cat.icon} {cat.label}</span>
            </label>
          ))}
        </div>
      </div>

      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Customer Rating
        </label>
        <div className="space-y-2">
          {ratingOptions.map(option => (
            <label
              key={option.value}
              className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 cursor-pointer transition"
            >
              <input
                type="radio"
                name="rating"
                value={option.value}
                checked={filters.rating === option.value}
                onChange={(e) => updateFilter("rating", e.target.value)}
                className="w-4 h-4 text-black focus:ring-black"
              />
              <div className="flex items-center gap-2">
                {option.stars > 0 && (
                  <>
                    <StarRating rating={option.stars} size="sm" />
                    <span className="text-sm text-gray-600">& above</span>
                  </>
                )}
                {option.stars === 0 && (
                  <span className="text-sm">{option.label}</span>
                )}
              </div>
            </label>
          ))}
        </div>
      </div>

     
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Price Range (₹)
        </label>
        <div className="grid grid-cols-2 gap-3">
          <input
            type="number"
            placeholder="Min"
            className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent"
            value={filters.minPrice}
            onChange={(e) => handlePriceChange("minPrice", e.target.value)}
          />
          <input
            type="number"
            placeholder="Max"
            className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent"
            value={filters.maxPrice}
            onChange={(e) => handlePriceChange("maxPrice", e.target.value)}
          />
        </div>
      </div>

      
      {activeFiltersCount > 0 && (
        <button
          onClick={clearAllFilters}
          className="w-full text-center text-sm text-gray-600 hover:text-black py-2 transition"
        >
          Clear all filters
        </button>
      )}
    </div>
  );

  const ProductCard = ({ product }) => (
    <div className="group bg-white rounded-xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100">
      <div className="relative overflow-hidden bg-gray-50 aspect-square">
        <img
          src={product.images?.[0] || "https://via.placeholder.com/300x300?text=No+Image"}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          loading="lazy"
        />
        {product.discount && (
          <span className="absolute top-2 left-2 bg-red-500 text-white text-xs px-2 py-1 rounded-full">
            -{product.discount}%
          </span>
        )}
      </div>

      <div className="p-4">
        <h3 className="font-semibold text-gray-800 line-clamp-2 mb-2 min-h-[3rem]">
          {product.name}
        </h3>
        
        
        {product.rating && (
          <div className="mb-2">
            <StarRating rating={product.rating} showNumber={true} />
          </div>
        )}
        
        <div className="flex items-baseline gap-2 mb-3">
          <span className="text-xl font-bold text-gray-900 flex items-center">
            <IndianRupee className="w-4 h-4" />
            {product.price.toLocaleString('en-IN')}
          </span>
          {product.originalPrice && (
            <span className="text-sm text-gray-500 line-through">
              ₹{product.originalPrice.toLocaleString('en-IN')}
            </span>
          )}
        </div>

        <Link
          to={`/products/${product.slug}`}
          className="block text-center bg-black text-white py-2 rounded-lg hover:bg-gray-800 transition-colors duration-200"
        >
          View Details
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      
      <div className="bg-white border-b sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            
            <div className="relative w-full md:w-96">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search products..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent"
                value={filters.search}
                onChange={(e) => updateFilter("search", e.target.value)}
              />
            </div>

            
            <div className="hidden md:flex items-center gap-3 w-full md:w-auto">
              <select
                className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-black"
                value={filters.sort}
                onChange={(e) => updateFilter("sort", e.target.value)}
              >
                {sortOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

           
            <div className="flex md:hidden gap-3 w-full">
              <select
                className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-black"
                value={filters.sort}
                onChange={(e) => updateFilter("sort", e.target.value)}
              >
                {sortOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              
              <button
                onClick={() => setShowMobileFilters(true)}
                className="relative px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition flex items-center gap-2"
              >
                <SlidersHorizontal className="w-5 h-5" />
                <span>Filters</span>
                {activeFiltersCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-black text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                    {activeFiltersCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex gap-8">
          
          <aside className="hidden md:block w-80 shrink-0">
            <div className="sticky top-24 bg-white rounded-xl p-6 shadow-sm">
              <FilterSection />
            </div>
          </aside>

          
          <main className="flex-1">
            
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-semibold text-gray-800">
                {loading ? "Loading..." : `${pagination.totalProducts} Products Found`}
              </h2>
              {activeFiltersCount > 0 && (
                <button
                  onClick={clearAllFilters}
                  className="text-sm text-gray-600 hover:text-black transition"
                >
                  Clear all
                </button>
              )}
            </div>

            
            {loading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="bg-white rounded-xl p-4 animate-pulse">
                    <div className="bg-gray-200 h-48 rounded-lg mb-4"></div>
                    <div className="h-4 bg-gray-200 rounded mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                  </div>
                ))}
              </div>
            ) : error ? (
              <div className="text-center py-12">
                <div className="text-red-500 mb-4">{error}</div>
                <button
                  onClick={fetchProducts}
                  className="px-6 py-2 bg-black text-white rounded-lg hover:bg-gray-800"
                >
                  Try Again
                </button>
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500 text-lg">No products found</p>
                <button
                  onClick={clearAllFilters}
                  className="mt-4 px-6 py-2 bg-black text-white rounded-lg hover:bg-gray-800"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
                  {products.map(product => (
                    <ProductCard key={product._id} product={product} />
                  ))}
                </div>
                
                
                <Pagination />
              </>
            )}
          </main>
        </div>
      </div>

      
      {showMobileFilters && (
        <div className="fixed inset-0 z-50">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowMobileFilters(false)}
          />
          <div className="absolute right-0 top-0 h-full w-full max-w-sm bg-white shadow-xl animate-slide-in">
            <div className="h-full overflow-y-auto p-6">
              <FilterSection onClose={() => setShowMobileFilters(false)} />
              
              <button
                onClick={() => setShowMobileFilters(false)}
                className="mt-6 w-full bg-black text-white py-3 rounded-lg hover:bg-gray-800 transition-colors"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes slide-in {
          from {
            transform: translateX(100%);
          }
          to {
            transform: translateX(0);
          }
        }
        .animate-slide-in {
          animation: slide-in 0.3s ease-out;
        }
      `}</style>
    </div>
  );
};

export default Products;   

