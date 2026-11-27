import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { PortfolioProvider } from './context/PortfolioContext';
import { AdminAuthProvider } from './context/AdminAuthContext';
import PageLoader from './components/PageLoader';
import ScrollProgressBar from './components/ScrollProgressBar';
import AmbientBackdrop from './components/AmbientBackdrop';
import SharedProfilePortrait from './components/SharedProfilePortrait';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Skills from './components/Skills';
import Projects from './components/Projects';
import Analytics from './components/Analytics';
import Certificates from './components/Certificates';
import Resume from './components/Resume';
import Contact from './components/Contact';
import Footer from './components/Footer';

const AdminLogin = lazy(() => import('./admin/AdminLogin'));
const AdminDashboard = lazy(() => import('./admin/AdminDashboard'));
const ProjectCaseStudy = lazy(() => import('./components/ProjectCaseStudy'));

function PublicPortfolioPage() {
  const { hash } = useLocation();

  useEffect(() => {
    if (!hash) return;
    const targetId = hash.replace(/^#/, '');
    const timer = setTimeout(() => {
      document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
    return () => clearTimeout(timer);
  }, [hash]);

  return (
    <div className="relative min-h-screen bg-[#06070b] text-slate-100">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[120] focus:rounded-lg focus:bg-blue-600 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      <PageLoader />
      <ScrollProgressBar />
      <AmbientBackdrop />
      <SharedProfilePortrait />
      <Navbar />

      <main id="main-content">
        <Hero />
        <About />
        <Skills />
        <Projects />
        <Analytics />
        <Certificates />
        <Resume />
        <Contact />
      </main>

      <Footer />
    </div>
  );
}

function AdminRouteFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#06070b] font-mono text-sm text-slate-400">
      Loading admin workspace...
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <PortfolioProvider>
          <AdminAuthProvider>
            <Suspense fallback={<AdminRouteFallback />}>
              <Routes>
                <Route path="/" element={<PublicPortfolioPage />} />
                <Route path="/projects/:slug" element={<ProjectCaseStudy />} />
                <Route path="/admin/login" element={<AdminLogin />} />
                <Route path="/admin/dashboard/*" element={<AdminDashboard />} />
                <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </AdminAuthProvider>
        </PortfolioProvider>
      </BrowserRouter>
    </MotionConfig>
  );
}
