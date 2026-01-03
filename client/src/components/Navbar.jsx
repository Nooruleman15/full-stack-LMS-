import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, BookOpen, Menu } from 'lucide-react';
import { useState } from 'react';
const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="navbar">
            <div className="container" style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', textDecoration: 'none' }}>
                    <div style={{ background: 'linear-gradient(135deg, var(--primary), var(--accent))', padding: '0.5rem', borderRadius: '0.5rem', color: 'white' }}>
                        <BookOpen size={24} />
                    </div>
                    <span style={{ fontSize: '1.5rem', fontWeight: '800', fontFamily: 'Playfair Display', letterSpacing: '-0.02em', background: 'linear-gradient(to right, var(--text-main), var(--primary))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                        LMS Pro
                    </span>
                </Link>

                {/* Mobile Menu Toggle */}
                <button
                    className="mobile-menu-toggle"
                    onClick={() => setIsMenuOpen(!isMenuOpen)}
                    style={{ display: 'none', background: 'transparent', color: 'var(--text-main)' }}
                >
                    <Menu size={24} />
                </button>

                <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <Link to="/courses" style={{ fontWeight: '600', color: 'var(--text-muted)' }}>Browse Courses</Link>

                        {user ? (
                            <>
                                <Link to="/dashboard" className="btn btn-secondary" style={{ padding: '0.5rem 1rem', border: 'none', background: 'transparent' }}>
                                    Dashboard
                                </Link>
                                <div style={{ height: '32px', width: '1px', background: 'var(--border)' }}></div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                    <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'var(--primary-light)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                                        {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                                    </div>
                                    <button onClick={handleLogout} style={{ color: 'var(--text-muted)', background: 'transparent' }}>
                                        <LogOut size={20} />
                                    </button>
                                </div>
                            </>
                        ) : (
                            <div style={{ display: 'flex', gap: '1rem' }}>
                                <Link to="/login" style={{ fontWeight: '600', color: 'var(--text-main)', padding: '0.6rem' }}>Log in</Link>
                                <Link to="/register" className="btn btn-primary">Get Started</Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
