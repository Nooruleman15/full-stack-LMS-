import { Link } from 'react-router-dom';
import { BookOpen, Award, Users, ArrowRight } from 'lucide-react';

const Home = () => {
    return (
        <div>
            {/* Hero Section */}
            <section style={{
                background: 'linear-gradient(to bottom, white, #f0fdfa)',
                padding: '8rem 0 6rem',
                textAlign: 'center'
            }}>
                <div className="container" style={{ maxWidth: '900px' }}>
                    <span className="badge badge-purple" style={{ marginBottom: '1.5rem', fontSize: '0.9rem', padding: '0.5rem 1.5rem' }}>
                        The Future of Learning
                    </span>
                    <h1 style={{ fontSize: '4rem', marginBottom: '1.5rem', lineHeight: '1.1' }}>
                        Master New Skills with <br />
                        <span style={{ color: 'var(--primary)' }}>Professional Courses</span>
                    </h1>
                    <p style={{ fontSize: '1.25rem', color: 'var(--text-muted)', marginBottom: '3rem', maxWidth: '700px', margin: '0 auto 3rem' }}>
                        Join thousands of students and instructors on the most advanced learning platform.
                        Self-paced, comprehensive, and tailored to your success.
                    </p>
                    <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                        <Link to="/courses" className="btn btn-primary" style={{ padding: '0.8rem 2rem', fontSize: '1.1rem' }}>
                            Explore Courses <ArrowRight size={20} />
                        </Link>
                        <Link to="/register" className="btn btn-secondary" style={{ padding: '0.8rem 2rem', fontSize: '1.1rem' }}>
                            Become an Instructor
                        </Link>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section style={{ padding: '6rem 0', background: 'white' }}>
                <div className="container">
                    <div className="grid">
                        <div className="card" style={{ border: 'none', background: '#f8fafc', textAlign: 'center' }}>
                            <div style={{ width: '64px', height: '64px', background: 'white', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem', color: 'var(--primary)', boxShadow: 'var(--shadow-md)' }}>
                                <BookOpen size={32} />
                            </div>
                            <h3>Expert Content</h3>
                            <p style={{ color: 'var(--text-muted)' }}>Learn from industry experts offering high-quality video and text lessons.</p>
                        </div>
                        <div className="card" style={{ border: 'none', background: '#f8fafc', textAlign: 'center' }}>
                            <div style={{ width: '64px', height: '64px', background: 'white', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem', color: 'var(--accent)', boxShadow: 'var(--shadow-md)' }}>
                                <Users size={32} />
                            </div>
                            <h3>Active Community</h3>
                            <p style={{ color: 'var(--text-muted)' }}>Join a growing community of learners. Share, discuss, and grow together.</p>
                        </div>
                        <div className="card" style={{ border: 'none', background: '#f8fafc', textAlign: 'center' }}>
                            <div style={{ width: '64px', height: '64px', background: 'white', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem', color: 'var(--success)', boxShadow: 'var(--shadow-md)' }}>
                                <Award size={32} />
                            </div>
                            <h3>Certificates</h3>
                            <p style={{ color: 'var(--text-muted)' }}>Earn recognition for your hard work with completion certificates.</p>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Home;
