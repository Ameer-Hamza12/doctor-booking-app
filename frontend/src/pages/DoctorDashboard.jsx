import { useState, useEffect } from 'react';
import api from '../utils/api';
import { Calendar, Clock, User, CheckCircle2, XCircle, AlertCircle, RefreshCw } from 'lucide-react';
import { motion } from 'framer-motion';

const DoctorDashboard = () => {
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchAppointments = async () => {
        try {
            setLoading(true);
            const { data } = await api.get('/appointments/doctor');
            setAppointments(data);
            setError('');
        } catch (err) {
            setError('Failed to fetch appointments');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAppointments();
    }, []);

    const handleUpdateStatus = async (id, status) => {
        try {
            await api.put(`/appointments/${id}`, { status });
            fetchAppointments();
        } catch (err) {
            alert(err.response?.data?.message || 'Update failed');
        }
    };

    const getStatusStyle = (status) => {
        switch (status) {
            case 'confirmed': return 'bg-green-50 text-green-700 border-green-200';
            case 'cancelled': return 'bg-red-50 text-red-700 border-red-200';
            case 'completed': return 'bg-blue-50 text-blue-700 border-blue-200';
            default: return 'bg-amber-50 text-amber-700 border-amber-200';
        }
    };

    return (
        <div className="max-w-5xl mx-auto space-y-8 pb-12">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Doctor Dashboard</h1>
                    <p className="text-slate-500 mt-1">Monitor and manage your patient visits</p>
                </div>
                <button
                    onClick={fetchAppointments}
                    className="flex items-center gap-2 text-primary-600 font-semibold hover:bg-primary-50 px-4 py-2 rounded-xl transition-colors"
                >
                    <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                    Refresh
                </button>
            </div>

            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-2xl flex items-center gap-3">
                    <AlertCircle className="w-5 h-5" />
                    {error}
                </div>
            )}

            {loading && appointments.length === 0 ? (
                <div className="flex justify-center p-24">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
                </div>
            ) : appointments.length === 0 ? (
                <div className="bg-white rounded-3xl p-16 text-center border border-dashed border-slate-200 shadow-sm">
                    <Calendar className="w-20 h-20 text-slate-200 mx-auto mb-6" />
                    <h3 className="text-xl font-bold text-slate-900">No appointments scheduled</h3>
                    <p className="text-slate-500 mt-2 max-w-sm mx-auto">Once patients book appointments with you, they will appear here for your review.</p>
                </div>
            ) : (
                <div className="grid gap-6">
                    {appointments.map((apt) => (
                        <motion.div
                            key={apt._id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm hover:shadow-md transition-shadow flex flex-col md:flex-row md:items-center justify-between gap-8"
                        >
                            <div className="flex gap-6 items-start">
                                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border shrink-0 ${getStatusStyle(apt.status)}`}>
                                    {apt.status === 'confirmed' ? <CheckCircle2 className="w-6 h-6" /> :
                                        apt.status === 'cancelled' ? <XCircle className="w-6 h-6" /> :
                                            <Clock className="w-6 h-6" />}
                                </div>
                                <div>
                                    <div className="flex items-center gap-3 mb-1">
                                        <h3 className="text-lg font-bold text-slate-900">{apt.patient?.name}</h3>
                                        <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${getStatusStyle(apt.status)}`}>
                                            {apt.status}
                                        </span>
                                    </div>
                                    <p className="text-slate-500 text-sm italic mb-4">"{apt.notes || 'No notes provided'}"</p>

                                    <div className="flex flex-wrap gap-6">
                                        <div className="flex items-center gap-2 text-sm text-slate-600 font-medium">
                                            <Calendar className="w-4 h-4 text-primary-500" />
                                            {new Date(apt.appointment_date).toLocaleDateString(undefined, { dateStyle: 'long' })}
                                        </div>
                                        <div className="flex items-center gap-2 text-sm text-slate-600 font-medium">
                                            <Clock className="w-4 h-4 text-primary-500" />
                                            {new Date(apt.appointment_date).toLocaleTimeString(undefined, { timeStyle: 'short' })}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center gap-3 shrink-0">
                                {apt.status === 'pending' && (
                                    <button
                                        onClick={() => handleUpdateStatus(apt._id, 'confirmed')}
                                        className="bg-primary-600 text-white px-5 py-2.5 rounded-2xl font-bold text-sm hover:bg-primary-700 transition-all shadow-lg shadow-primary-100"
                                    >
                                        Confirm
                                    </button>
                                )}
                                {apt.status === 'confirmed' && (
                                    <button
                                        onClick={() => handleUpdateStatus(apt._id, 'completed')}
                                        className="bg-green-600 text-white px-5 py-2.5 rounded-2xl font-bold text-sm hover:bg-green-700 transition-all shadow-lg shadow-green-100"
                                    >
                                        Mark Done
                                    </button>
                                )}
                                {(apt.status === 'pending' || apt.status === 'confirmed') && (
                                    <button
                                        onClick={() => handleUpdateStatus(apt._id, 'cancelled')}
                                        className="text-red-600 hover:bg-red-50 px-5 py-2.5 rounded-2xl font-bold text-sm transition-all"
                                    >
                                        Cancel
                                    </button>
                                )}
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default DoctorDashboard;
