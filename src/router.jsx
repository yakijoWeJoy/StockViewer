import { createBrowserRouter } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Dashboard from './components/dashboard/Dashboard';
import StockSearch from './components/stock/StockSearch';
import Portfolio from './components/portfolio/Portfolio';
import TransactionHistory from './components/transactions/TransactionHistory';
import WelcomeScreen from './components/welcome/WelcomeScreen';
import LearnPage from './components/lessons/LearnPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      {
        index: true,
        element: <Dashboard />
      },
      {
        path: 'search',
        element: <StockSearch />
      },
      {
        path: 'portfolio',
        element: <Portfolio />
      },
      {
        path: 'transactions',
        element: <TransactionHistory />
      },
      {
        path: 'learn',
        element: <LearnPage />
      },
      {
        path: 'welcome',
        element: <WelcomeScreen />
      }
    ]
  }
]);
