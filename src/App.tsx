import { BrowserRouter } from "react-router-dom";
import PageTransition from "./components/PageTransition";
import AppRoutes from "./routes/AppRoutes";

function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, "")}>
      <PageTransition>
        <AppRoutes />
      </PageTransition>
    </BrowserRouter>
  );
}

export default App;
