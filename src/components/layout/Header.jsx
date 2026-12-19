import { Link, useLocation } from 'react-router-dom';
import { Home, ShoppingCart, Briefcase, History, GraduationCap, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { usePortfolio } from '../../contexts/PortfolioContext';
import { useLearning } from '../../contexts/LearningContext';
import { formatILS } from '../../utils/formatters';
import Num from '../common/Num';

const navigation = [
  { name: 'הבית שלי', path: '/', icon: Home },
  { name: 'בוחרים מניות', path: '/search', icon: ShoppingCart },
  { name: 'התיק שלי', path: '/portfolio', icon: Briefcase },
  { name: 'מה עשיתי', path: '/transactions', icon: History },
  { name: 'אקדמיית הכסף', path: '/learn', icon: GraduationCap }
];

function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const { user } = usePortfolio();
  const { xp, level } = useLearning();

  const isActive = (path) => (path === '/' ? location.pathname === '/' : location.pathname.startsWith(path));

  const linkClass = (path) =>
    `flex items-center gap-2 px-3 py-2 rounded-xl transition-colors ${
      isActive(path) ? 'bg-primary-100 text-primary-700 font-bold' : 'text-gray-600 hover:bg-gray-100'
    }`;

  return (
    <header className="bg-white shadow-sm sticky top-0 z-40">
      <nav className="container mx-auto px-4 max-w-6xl">
        <div className="flex items-center justify-between h-16 gap-3">
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <span className="text-3xl">🚀</span>
            <span className="text-xl font-extrabold text-gray-900">שוברים את השוק</span>
          </Link>

          <div className="hidden lg:flex items-center gap-1">
            {navigation.map(({ name, path, icon: Icon }) => (
              <Link key={path} to={path} className={linkClass(path)}>
                <Icon size={18} />
                <span>{name}</span>
              </Link>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-2">
            <Link
              to="/learn"
              className="flex items-center gap-1 bg-purple-50 text-purple-700 px-3 py-2 rounded-xl font-bold"
              title={`${level.title}: ${xp} נקודות ידע`}
            >
              <span>{level.emoji}</span>
              <Num>{xp} XP</Num>
            </Link>
            <div className="flex items-center gap-1 bg-green-50 text-green-700 px-3 py-2 rounded-xl font-bold" title="כסף פנוי בקופה">
              <span>💰</span>
              <span>{formatILS(user.currentCash)}</span>
            </div>
          </div>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg"
            aria-label="תפריט"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden py-4 border-t">
            <div className="flex flex-col gap-2">
              {navigation.map(({ name, path, icon: Icon }) => (
                <Link key={path} to={path} onClick={() => setMobileMenuOpen(false)} className={linkClass(path)}>
                  <Icon size={20} />
                  <span>{name}</span>
                </Link>
              ))}
              <div className="flex gap-2 mt-2">
                <div className="flex-1 bg-green-50 text-green-700 px-4 py-3 rounded-xl font-bold">
                  💰 בקופה: {formatILS(user.currentCash)}
                </div>
                <div className="bg-purple-50 text-purple-700 px-4 py-3 rounded-xl font-bold">
                  {level.emoji} <Num>{xp} XP</Num>
                </div>
              </div>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}

export default Header;
