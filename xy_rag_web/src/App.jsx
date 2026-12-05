import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import HomePage from './pages/HomePage'
import CollectionsPage from './pages/CollectionsPage'
import CollectionFormPage from './pages/CollectionFormPage'
import DataTypesPage from './pages/DataTypesPage'
import DataTypeFormPage from './pages/DataTypeFormPage'
import LayoutAnalyzePage from './pages/LayoutAnalyzePage'
import OxrPage from './pages/oxr/OxrPage'

/**
 * 应用路由配置
 *
 * 使用 BrowserRouter 管理 SPA 路由，整体布局由 Layout 组件包裹。
 */
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="collections" element={<CollectionsPage />} />
          <Route path="collections/new" element={<CollectionFormPage />} />
          <Route path="collections/:qdrantName/edit" element={<CollectionFormPage />} />
          <Route path="data-types" element={<DataTypesPage />} />
          <Route path="data-types/new" element={<DataTypeFormPage />} />
          <Route path="data-types/:id/edit" element={<DataTypeFormPage />} />
          <Route path="layout-analyze" element={<LayoutAnalyzePage />} />
          <Route path="oxr" element={<OxrPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
