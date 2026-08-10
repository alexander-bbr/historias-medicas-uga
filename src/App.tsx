import { BrowserRouter } from "react-router-dom";
import { AppRoutes } from "./config/AppRoutes";
import { AuthProvider } from "./context/AuthContext";
import { Header } from "./layout/Header";
import { Sidebar } from "./layout/Sidebar";
import { Footer } from "./layout/Footer";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Header />
        <Sidebar />
        <main id="main">
          <AppRoutes />
        </main>
        <Footer />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
