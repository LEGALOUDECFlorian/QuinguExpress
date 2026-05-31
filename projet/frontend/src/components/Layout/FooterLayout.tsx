function FooterLayout() {
  return (
    <footer className="footer">
      <p>© {new Date().getFullYear()} - LocalExpress</p>
      <p className="footer__tagline">Votre marché de proximité livré sans compromis.</p>
    </footer>
  );
}

export default FooterLayout;
