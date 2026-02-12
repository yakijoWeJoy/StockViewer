import { Heart } from 'lucide-react';

function Footer() {
  return (
    <footer className="bg-white border-t mt-auto">
      <div className="container mx-auto px-4 py-6 max-w-7xl">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-gray-600">
            <span>Made with</span>
            <Heart className="text-red-500" size={16} fill="currentColor" />
            <span>for learning</span>
          </div>

          <div className="text-sm text-gray-500 text-center">
            <p>StockViewer - Educational Stock Market Simulator</p>
            <p className="mt-1">Not real money. For educational purposes only.</p>
          </div>

          <div className="text-sm text-gray-500">
            © {new Date().getFullYear()} StockViewer
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
