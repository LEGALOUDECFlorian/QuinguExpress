import { Outlet, useLocation } from "react-router-dom";
import { FooterLayout, HeaderLayout } from "./components/Layout";
import './stylesheet/main.scss';

function App() {

  const location = useLocation();
	
	const isHomePage = location.pathname === "/";

  return (
    <div className="app">
      {
        !isHomePage && (
          <HeaderLayout />
        ) 
      }
      <main>
      <Outlet />
      </main>
      <FooterLayout />
    </div>
  )
}

export default App
