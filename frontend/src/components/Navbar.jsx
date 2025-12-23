import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Stethoscope, LogOut, User, Calendar } from 'lucide-react';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="bg-white shadow-sm sticky top-0 z-50">
            <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                <Link to="/" className="flex items-center gap-2 text-primary-600 font-bold text-xl">
                    <Stethoscope className="w-8 h-8" />
                    <span>HealthSync</span>
                </Link>

                <div className="flex items-center gap-6">
                    <Link to="/doctors" className="text-slate-600 hover:text-primary-600 font-medium">Find Doctors</Link>
                    {user ? (
                        <>
                            {user.role === 'doctor' ? (
                                <Link to="/doctor-dashboard" className="text-slate-600 hover:text-primary-600 font-medium flex items-center gap-1">
                                    <Calendar className="w-4 h-4" />
                                    Doctor Dashboard
                                </Link>
                            ) : (
                                <Link to="/dashboard" className="text-slate-600 hover:text-primary-600 font-medium flex items-center gap-1">
                                    <Calendar className="w-4 h-4" />
                                    My Appointments
                                </Link>
                            )}
                            <div className="flex items-center gap-4 pl-4 border-l border-slate-200">
                                <span className="text-slate-700 font-medium">Hi, {user.name}</span>
                                <button
                                    onClick={handleLogout}
                                    className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
                                    title="Logout"
                                >
                                    <LogOut className="w-5 h-5" />
                                </button>
                            </div>
                        </>
                    ) : (
                        <div className="flex items-center gap-4">
                            <Link to="/login" className="text-slate-600 hover:text-primary-600 font-medium">Login</Link>
                            <Link to="/register" className="bg-primary-600 text-white px-5 py-2 rounded-full font-medium hover:bg-primary-700 transition-colors shadow-lg shadow-primary-200">
                                Get Started
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
