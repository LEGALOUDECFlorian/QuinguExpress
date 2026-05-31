import { Link } from "react-router-dom";
import logo from "./../../assets/quingu_localexpress_logo.svg";

function HeaderLayout() {
  return (
    <header className="header">
      <Link className="header__logo-container" to="/">
        <img className="header__logo" src={logo} alt="LocalExpress" />
      </Link>
      <div className="header__brand">
        <h1 className="header__title">QuinguExpress</h1>
        <p className="header__subtitle">Courses locales livrées en quelques minutes</p>
      </div>
    </header>
  );
}

export default HeaderLayout;