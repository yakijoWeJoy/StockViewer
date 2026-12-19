import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { logger } from '../../services/logging/logger';

// Logs a page_view each time the route changes. Renders nothing.
export default function PageViewTracker() {
  const location = useLocation();
  useEffect(() => {
    logger.pageView(location.pathname);
  }, [location.pathname]);
  return null;
}
