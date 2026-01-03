import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useEffect } from 'react';
import AdminDashboard from './AdminDashboard';
import InstructorDashboard from './InstructorDashboard';
import StudentDashboard from './StudentDashboard';

const Dashboard = () => {
    const { user, loading } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (!loading && !user) {
            navigate('/login');
        }
    }, [user, loading, navigate]);

    if (loading) return <div className="container" style={{ marginTop: '2rem' }}>Loading Dashboard...</div>;
    if (!user) return <div className="container" style={{ marginTop: '2rem' }}>Please login to view dashboard.</div>;

    if (user.role === 'admin') {
        return <AdminDashboard />;
    } else if (user.role === 'instructor') {
        return <InstructorDashboard />;
    } else {
        return <StudentDashboard />;
    }
};

export default Dashboard;
