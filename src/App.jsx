import { lazy, Suspense } from "react";
import { HashRouter, Routes, Route } from "react-router-dom";
import Layout from "./Layout.jsx";
import Homepage from "./pages/Homepage.jsx";
import MapPage from "./pages/MapPage.jsx";

// 開票地圖：新版是主頁；舊版（新手時期的第一版）留在 mappage/v1 當紀念
// 新版地圖資料比較大，用到時才載入
const MapPage2 = lazy(() => import("./pages/MapPage2.jsx"));

function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Homepage />} />
          <Route
            path="mappage"
            element={
              <Suspense fallback={null}>
                <MapPage2 />
              </Suspense>
            }
          />
          <Route path="mappage/v1" element={<MapPage />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}

export default App;
