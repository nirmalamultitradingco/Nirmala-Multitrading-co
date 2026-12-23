/**
 * @file PartnerProductsOnly.jsx
 * @description Standalone headerless and footerless page displaying ONLY the products assigned to a partner from MongoDB (no external supplier links or contact details).
 */
import { useEffect, useState, useCallback, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/axios.js';
import { SplitProductCard } from '../components/products/SplitProductCard.jsx';
import Loader from '../components/Loader.jsx';
import EmptyState from '../components/EmptyState.jsx';
import CustomCursor from '../components/CustomCursor.jsx';
import BackButton from '../components/BackButton.jsx';
import { onLiveSync } from '../utils/liveSync.js';

export default function PartnerProductsOnly() {
  const { slug } = useParams();
  const [partner, setPartner] = useState(null);
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadPartnerProducts = useCallback(() => {
    setError('');
    return api
      .get(`/partners/${slug}`, { params: { _t: Date.now() } })
      .then((res) => {
        setPartner(res.data?.partner || null);
        setProducts(Array.isArray(res.data?.products) ? res.data.products : []);
      })
      .catch((err) => {
        setError(err.message || 'Unable to load products.');
      })
      .finally(() => {
        setLoading(false);
      });
  }, [slug]);

  useEffect(() => {
    setLoading(true);
    loadPartnerProducts();
    return onLiveSync(['products', 'partners'], loadPartnerProducts);
  }, [loadPartnerProducts]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        (p.name && p.name.toLowerCase().includes(q)) ||
        (p.hsCode && p.hsCode.toLowerCase().includes(q)) ||
        (p.origin && p.origin.toLowerCase().includes(q)) ||
        (p.segment?.name && p.segment.name.toLowerCase().includes(q))
    );
  }, [products, search]);

  if (loading) {
    return (
      <div className="min-h-screen bg-paper flex items-center justify-center">
        <CustomCursor />
        <Loader />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-paper flex items-center justify-center p-6">
        <CustomCursor />
        <EmptyState title="Products unavailable" hint={error} />
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-paper py-10 sm:py-14">
      <CustomCursor />
      <div className="container-x space-y-8">
        {/* Clean Minimal Title Row (No Header, No Footer, No Supplier Contact Info) */}
        <div className="border-b border-line/60 pb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-3">
            <BackButton fallbackTo="/partners" label="Back" variant="public" />
            <div>
              <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-gold">
                Export Catalogue
              </span>
              <h1 className="mt-1 font-display text-2xl sm:text-3xl font-black text-ink dark:text-paper">
                {partner?.name ? `${partner.name} — Products` : 'Products'}
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {products.length > 0 && (
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products or HS code…"
                className="h-10 w-56 sm:w-64 rounded-full border border-line bg-white px-4 text-xs sm:text-sm text-ink placeholder:text-ink/40 focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/15"
              />
            )}
            <span className="font-mono text-xs font-semibold text-moss bg-forest/5 px-3 py-2 rounded-full border border-forest/15 whitespace-nowrap">
              {filteredProducts.length} {filteredProducts.length === 1 ? 'Product' : 'Products'}
            </span>
          </div>
        </div>

        {/* Products Grid */}
        {filteredProducts.length === 0 ? (
          <EmptyState
            title={search ? 'No matching products' : 'No products listed yet'}
            hint={
              search
                ? 'Try a different keyword or clear the search box.'
                : 'Assign products to this partner from Admin Panel → Products to show them here.'
            }
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 items-stretch">
            {filteredProducts.map((p) => (
              <SplitProductCard key={p._id} product={p} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
