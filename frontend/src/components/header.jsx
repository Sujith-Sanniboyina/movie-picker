/**
 * 
 * This component renders the top navigation bar of the Movie-Picker application
 * It displays the brand name/logo and navigation links
 * 
 */

import { supabase } from '../services/supabase'

export default function Header({ session, onOpenAuth }) {
  async function signOut() {
    await supabase.auth.signOut()
  }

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
      <div className="auth-header-actions">
        {session ? (
          <>
            <span className="auth-header-email">{session.user.email}</span>
            <button className="header-auth-button" type="button" onClick={signOut}>Sign out</button>
          </>
        ) : (
          <>
            <button className="header-auth-button" type="button" onClick={() => onOpenAuth('sign-in')}>Sign in</button>
            <button className="header-auth-button" type="button" onClick={() => onOpenAuth('sign-up')}>Sign up</button>
          </>
        )}
      </div>
    </header>
  );
}