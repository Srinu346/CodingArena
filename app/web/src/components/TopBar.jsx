import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function TopBar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const initials = user?.username?.slice(0, 2).toUpperCase() || '?';

  return (
    <header className="border-b border-line bg-surface">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <button
          className="text-sm font-bold tracking-tight text-paper"
          onClick={() => navigate('/home')}
        >
          CODING ARENA
        </button>

        <div className="relative">
          <button
            className="flex items-center gap-2 text-sm text-paper hover:opacity-80 transition-opacity"
            onClick={() => setMenuOpen((v) => !v)}
          >
            <span className="w-8 h-8 rounded-full bg-paper text-white flex items-center justify-center text-xs font-semibold font-mono">
              {initials}
            </span>
            <span>{user?.username}</span>
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-2 w-40 bg-surface border border-line rounded-lg py-1 shadow-lg">
              <button
                className="w-full text-left px-3 py-2 text-sm text-paper hover:bg-black/[0.03]"
                onClick={handleLogout}
              >
                Log out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
