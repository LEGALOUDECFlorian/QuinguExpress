import { NavLink } from "react-router-dom";
import logo from "./../../assets/quingu_localexpress_logo.svg";

function HomePageLayout() {
  return (
    <div className="homepage">

      <div className="homepage__logo__container">
        <img className="homepage__logo" src={logo} alt="LocalExpress" />
      </div>
      <div className="homepage__title__container">
        <div className="homepage__title__container__text">
        <h1 className="homepage__title">QuinguExpress</h1>
        <h2 className="homepage__title__secondary">Vos courses livrées avec le sourire</h2>
        </div> 
      <NavLink
        type="button"
        className="button "
        to="/login"
      >
        Se connecter
      </NavLink>
      </div>
      
    </div>

  );
}

export default HomePageLayout;