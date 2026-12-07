import { BrowserRouter, Route, Routes } from "react-router-dom";
import { WorkspaceShell } from "./components/layout/WorkspaceShell";
import { ContentPage } from "./pages/ContentPage";
import { Home } from "./pages/Home";
import { NotFound } from "./pages/NotFound";

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<WorkspaceShell />}>
          <Route index element={<Home />} />
          <Route path="/learn/*" element={<ContentPage />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
