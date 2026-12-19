import { Outlet } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import PageViewTracker from '../common/PageViewTracker';

function Layout() {
  return (
    <div className="min-h-screen flex flex-col">
      <PageViewTracker />
      <Header />
      <main className="flex-1 container mx-auto px-4 py-6 max-w-7xl">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export default Layout;
