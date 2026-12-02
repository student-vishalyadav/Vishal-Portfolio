import { lazy, Suspense } from "react";
import { Routes, Route, Navigate, Link } from "react-router-dom";
import PortfolioHome from "./components/editorial/PortfolioHome";
import "./portfolio.css";
import { SiteContentProvider } from "./context/SiteContentContext";

const EditorialCaseStudy = lazy(() => import("./components/editorial/EditorialCaseStudy"));
const AdminLogin = lazy(() => import("./components/admin/AdminLogin"));
const AdminDashboard = lazy(() => import("./components/admin/AdminDashboard"));

function NotFound() {
  return (
    <div className="portfolio">
      <main className="not-found page-width" id="main-content">
        <h1>Page not found.</h1>
        <p>The page may have moved or the address may be incorrect.</p>
        <Link className="inline-link" to="/">Return home</Link>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <Suspense fallback={<div className="page-loading" role="status">Loading page…</div>}>
        <Routes>
          <Route path="/" element={<SiteContentProvider><PortfolioHome /></SiteContentProvider>} />
          <Route path="/projects/:slug" element={<SiteContentProvider><EditorialCaseStudy /></SiteContentProvider>} />
          <Route path="/admin/preview" element={<SiteContentProvider preview><PortfolioHome /></SiteContentProvider>} />
          <Route path="/admin/preview/projects/:slug" element={<SiteContentProvider preview><EditorialCaseStudy /></SiteContentProvider>} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </>
  );
}
