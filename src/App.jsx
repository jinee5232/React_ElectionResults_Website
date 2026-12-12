import { lazy, Suspense } from "react";
import { HashRouter, Routes, Route } from "react-router-dom";
import Layout from "./Layout.jsx";
import Homepage from "./pages/Homepage.jsx";
import MapPage from "./pages/MapPage.jsx";

// 地圖資料比較大，用到時才載入
const MapPage2 = lazy(() => import("./pages/MapPage2.jsx"));

function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Homepage />} />
          <Route path="mappage" element={<MapPage />} />
          <Route
            path="mappage2"
            element={
              <Suspense fallback={null}>
                <MapPage2 />
              </Suspense>
            }
          />
        </Route>
      </Routes>
    </HashRouter>
  );
}

export default App;
