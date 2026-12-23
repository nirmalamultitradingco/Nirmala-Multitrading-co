/**
 * @file App.jsx
 * @description Top-level client router: defines public website routes, protected Admin CMS routes (lazy-loaded), and private Export CRM routes.
 */
import { Routes, Route, Navigate, useParams } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import Layout from './components/Layout.jsx';
import ProtectedRoute from './components/admin/ProtectedRoute.jsx';
import AdminLayout from './components/admin/AdminLayout.jsx';

import Home from './pages/Home.jsx';

// Lazy-load secondary public pages so initial Home page opens fast
const Segments = lazy(() => import('./pages/Segments.jsx'));
const SegmentDetail = lazy(() => import('./pages/SegmentDetail.jsx'));
const Products = lazy(() => import('./pages/Products.jsx'));
const ProductDetail = lazy(() => import('./pages/ProductDetail.jsx'));
const Partners = lazy(() => import('./pages/Partners.jsx'));
const PartnerProductsOnly = lazy(() => import('./pages/PartnerProductsOnly.jsx'));
const BecomePartner = lazy(() => import('./pages/BecomePartner.jsx'));
const Brochures = lazy(() => import('./pages/Brochures.jsx'));
const SegmentBrochures = lazy(() => import('./pages/SegmentBrochures.jsx'));
const About = lazy(() => import('./pages/About.jsx'));
const Inquiry = lazy(() => import('./pages/Inquiry.jsx'));
const News = lazy(() => import('./pages/News.jsx'));
const NewsDetail = lazy(() => import('./pages/NewsDetail.jsx'));
const Unsubscribe = lazy(() => import('./pages/Unsubscribe.jsx'));
const NotFound = lazy(() => import('./pages/NotFound.jsx'));

const Login = lazy(() => import('./pages/admin/Login.jsx'));
const Dashboard = lazy(() => import('./pages/admin/Dashboard.jsx'));
const ManageSegments = lazy(() => import('./pages/admin/ManageSegments.jsx'));
const ManageSubSegments = lazy(() => import('./pages/admin/ManageSubSegments.jsx'));
const ManageProducts = lazy(() => import('./pages/admin/ManageProducts.jsx'));
const ManagePartners = lazy(() => import('./pages/admin/ManagePartners.jsx'));
const ManageBrochures = lazy(() => import('./pages/admin/ManageBrochures.jsx'));
const Inquiries = lazy(() => import('./pages/admin/Inquiries.jsx'));
const ManageSiteContent = lazy(() => import('./pages/admin/ManageSiteContent.jsx'));
const ManageNews = lazy(() => import('./pages/admin/ManageNews.jsx'));
const ManageSubscribers = lazy(() => import('./pages/admin/ManageSubscribers.jsx'));
const Profile = lazy(() => import('./pages/admin/Profile.jsx'));

// Export CRM Portal (Private & Hidden)
import CrmProtectedRoute from './components/crm/CrmProtectedRoute.jsx';
import CrmLayout from './components/crm/CrmLayout.jsx';

const CrmLogin = lazy(() => import('./pages/crm/CrmLogin.jsx'));
const CrmDashboard = lazy(() => import('./pages/crm/CrmDashboard.jsx'));
const CrmBuyers = lazy(() => import('./pages/crm/CrmBuyers.jsx'));
const CrmShipments = lazy(() => import('./pages/crm/CrmShipments.jsx'));
const CrmDocuments = lazy(() => import('./pages/crm/CrmDocuments.jsx'));
const CrmSettings = lazy(() => import('./pages/crm/CrmSettings.jsx'));

function CrmLoadingFallback() {
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-slate-100">
      <div className="w-12 h-12 rounded-full border-4 border-emerald-500/20 border-t-emerald-400 animate-spin mb-3" />
      <p className="text-xs font-mono uppercase tracking-widest text-slate-400">
        Loading Trade CRM...
      </p>
    </div>
  );
}

function AdminLoadingFallback() {
  return (
    <div className="flex h-64 w-full items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-forest border-t-gold" />
        <p className="font-mono text-xs font-semibold text-ink/60 uppercase tracking-wider">
          Loading Workspace…
        </p>
      </div>
    </div>
  );
}


function SegmentRedirect() {
  const { slug, subsegmentSlug } = useParams();
  if (slug && subsegmentSlug) {
    return <Navigate to={`/products/${slug}/${subsegmentSlug}`} replace />;
  }
  if (slug) {
    return <Navigate to={`/products/${slug}`} replace />;
  }
  return <Navigate to="/products" replace />;
}

function NewsRedirect() {
  const { slug } = useParams();
  if (slug) {
    return <Navigate to={`/blog/${slug}`} replace />;
  }
  return <Navigate to="/blog" replace />;
}

export default function App() {
  return (
    <Routes>
      {/* Public site */}
      <Route element={<Layout />}>
        <Route index element={<Home />} />

        {/* Products (categories) */}
        <Route path="products" element={<Segments />} />
        <Route path="products/:slug/:subsegmentSlug" element={<SegmentDetail />} />
        <Route path="products/:slug" element={<SegmentDetail />} />
        <Route path="products/category/:slug" element={<SegmentDetail />} />
        <Route path="category/:slug" element={<SegmentDetail />} />
        <Route path="categories" element={<Navigate to="/products" replace />} />

        {/* Product Details (catalogue & single product with dynamic aliases) */}
        <Route path="product-details" element={<Products />} />
        <Route path="product-details/:slug" element={<ProductDetail />} />
        <Route path="product/:slug" element={<ProductDetail />} />
        <Route path="products/item/:slug" element={<ProductDetail />} />
        <Route path="products/detail/:slug" element={<ProductDetail />} />

        {/* Blog */}
        <Route path="blog" element={<News />} />
        <Route path="blog/:slug" element={<NewsDetail />} />

        {/* Backwards-compatibility redirects */}
        <Route path="segments" element={<Navigate to="/products" replace />} />
        <Route path="segments/:slug/:subsegmentSlug" element={<SegmentRedirect />} />
        <Route path="segments/:slug" element={<SegmentRedirect />} />
        <Route path="news" element={<Navigate to="/blog" replace />} />
        <Route path="news/:slug" element={<NewsRedirect />} />

        <Route path="partners" element={<Partners />} />
        <Route path="become-a-partner" element={<BecomePartner />} />
        <Route path="partners/register" element={<Navigate to="/become-a-partner" replace />} />
        <Route path="brochures" element={<Brochures />} />
        <Route path="brochures/:slug" element={<SegmentBrochures />} />
        <Route path="about" element={<About />} />
        <Route path="inquiry" element={<Inquiry />} />
        <Route path="inquiry/:productSlug" element={<Inquiry />} />
        <Route path="unsubscribe" element={<Unsubscribe />} />
      </Route>

      {/* Standalone Partner Products-Only View (No Header, No Footer, No Supplier Contact Info) */}
      <Route
        path="/partners/:slug/products"
        element={
          <Suspense fallback={<div className="min-h-screen bg-paper flex items-center justify-center font-mono text-xs text-ink/60">Loading Products…</div>}>
            <PartnerProductsOnly />
          </Suspense>
        }
      />

      {/* Admin Login (Direct & Discreet Hidden Routes) */}
      <Route
        path="/admin/login"
        element={
          <Suspense fallback={<AdminLoadingFallback />}>
            <Login />
          </Suspense>
        }
      />
      <Route
        path="/portal"
        element={
          <Suspense fallback={<AdminLoadingFallback />}>
            <Login />
          </Suspense>
        }
      />
      <Route
        path="/staff"
        element={
          <Suspense fallback={<AdminLoadingFallback />}>
            <Login />
          </Suspense>
        }
      />
      <Route path="/manage" element={<Navigate to="/admin" replace />} />
      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <Suspense fallback={<AdminLoadingFallback />}>
              <AdminLayout />
            </Suspense>
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="segments" element={<ManageSegments />} />
        <Route path="subsegments" element={<ManageSubSegments />} />
        <Route path="products" element={<ManageProducts />} />
        <Route path="partners" element={<ManagePartners />} />
        <Route path="brochures" element={<ManageBrochures />} />
        <Route path="inquiries" element={<Inquiries />} />
        <Route path="subscribers" element={<ManageSubscribers />} />
        <Route path="content" element={<ManageSiteContent />} />
        <Route path="blog" element={<ManageNews />} />
        <Route path="news" element={<ManageNews />} />
        <Route path="profile" element={<Profile />} />
      </Route>

      {/* Standalone Export CRM Portal (Private & Hidden) */}
      <Route
        path="/crm/login"
        element={
          <Suspense fallback={<CrmLoadingFallback />}>
            <CrmLogin />
          </Suspense>
        }
      />
      <Route
        path="/crm"
        element={
          <CrmProtectedRoute>
            <Suspense fallback={<CrmLoadingFallback />}>
              <CrmLayout />
            </Suspense>
          </CrmProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/crm/dashboard" replace />} />
        <Route path="dashboard" element={<CrmDashboard />} />
        <Route path="buyers" element={<CrmBuyers />} />
        <Route path="shipments" element={<CrmShipments />} />
        <Route path="documents" element={<CrmDocuments />} />
        <Route path="settings" element={<CrmSettings />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
