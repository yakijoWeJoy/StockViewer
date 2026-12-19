import { Outlet } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import { LearningProvider } from '../../contexts/LearningContext';
import LessonModal from '../lessons/LessonModal';
import LessonInvite from '../lessons/LessonInvite';
import BadgeCelebration from '../lessons/BadgeCelebration';

function Layout() {
  return (
    <LearningProvider>
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 container mx-auto px-4 py-6 max-w-6xl">
          <Outlet />
        </main>
        <Footer />
        <LessonInvite />
        <LessonModal />
        <BadgeCelebration />
      </div>
    </LearningProvider>
  );
}

export default Layout;
