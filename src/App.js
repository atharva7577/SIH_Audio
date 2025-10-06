import CoolBackground from "./components/CoolBackground";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";

function App() {
  return (
    <div className="relative min-h-screen overflow-hidden text-white">
      <CoolBackground />
      <Navbar />
      <Home />
      <Footer />
    </div>
  );
}

export default App;
