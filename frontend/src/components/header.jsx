/**
 * 
 * This component renders the top navigation bar of the Movie-Picker application
 * It displays the brand name/logo and navigation links
 * 
 */

export default function Header() {
  return (
    <header className="site-header">
      {/* Brand / Logo */}
      <div className="brand">
        <span className="brand-mark">●</span> Movie-Picker
      </div>

      {/* Navigation */}
      <nav className="site-nav">
        <a href="#" className="nav-link nav-link--active">Home</a>
        <a href="#" className="nav-link">About Us</a>
        <a href="#" className="nav-link">FAQ</a>
      </nav>
    </header>
  );
}