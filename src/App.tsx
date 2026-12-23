import { Route, Routes } from 'react-router-dom';
import About from './pages/About';
import Contact from './pages/Contact';
import Door from './pages/Door';
import Home from './pages/Home';
import NotFound from './pages/NotFound';
import Project from './pages/Project';
import Work from './pages/Work';
import { OverlayProvider } from './site/Overlays';
import { Room } from './site/Room';

export default function App() {
  return (
    <OverlayProvider>
      <Routes>
        <Route index element={<Home />} />
        <Route path="door/:type" element={<Door />} />
        <Route path="work" element={<Work />} />
        <Route path="work/:slug" element={<Project />} />
        <Route path="about" element={<About />} />
        <Route path="contact" element={<Contact />} />
        <Route path="*" element={<Room title="Not found"><NotFound /></Room>} />
      </Routes>
    </OverlayProvider>
  );
}
