import { HashRouter, Routes, Route } from "react-router-dom";
import Layout from "./Layout.jsx";
import Homepage from "./pages/Homepage.jsx";
import MapPage from "./pages/MapPage.jsx";

function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Homepage />} />
          <Route path="mappage" element={<MapPage />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}

export default App;
