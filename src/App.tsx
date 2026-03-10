import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/layout';
import { TemplateList } from './features/templates';
import { PageList } from './features/pages';
import './styles/index.css';

/**
 * Main Application Component
 * 
 * Sets up routing and layout structure.
 */
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/templates" replace />} />
          <Route path="templates" element={<TemplateList />} />
          <Route path="templates/:templateId/pages" element={<PageList />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
