import { Link, useLocation } from 'react-router-dom';
import { TrendingUp, Search, Wallet, History, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { usePortfolio } from '../../contexts/PortfolioContext';

function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const { user } = usePortfolio();

  const navigation = [
    { name: 'Dashboard', path: '/', icon: TrendingUp },
    { name: 'Search Stocks', path: '/search', icon: Search },
    { name: 'Portfolio', path: '/portfolio', icon: Wallet },
    { name: 'History', path: '/transactions', icon: History },
  ];

  const isActive = (path) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <nav className="container mx-auto px-4 max-w-7xl">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <TrendingUp className="text-primary-500" size={32} />
            <span className="text-xl font-bold text-gray-900">StockViewer</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1">
            {navigation.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                    isActive(item.path)
                      ? 'bg-primary-50 text-primary-600 font-medium'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <Icon size={20} />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </div>

          {/* Cash Display */}
          <div className="hidden md:flex items-center gap-2 bg-green-50 px-4 py-2 rounded-lg">
            <Wallet className="text-green-600" size={20} />
            <span className="font-semibold text-green-600">
              ${user.currentCash.toLocaleString()}
            </span>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t">
            <div className="flex flex-col gap-2">
              {navigation.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                      isActive(item.path)
                        ? 'bg-primary-50 text-primary-600 font-medium'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <Icon size={20} />
                    <span>{item.name}</span>
                  </Link>
                );
              })}
              <div className="flex items-center gap-3 px-4 py-3 bg-green-50 rounded-lg mt-2">
                <Wallet className="text-green-600" size={20} />
                <span className="font-semibold text-green-600">
                  Available Cash: ${user.currentCash.toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}

export default Header;
