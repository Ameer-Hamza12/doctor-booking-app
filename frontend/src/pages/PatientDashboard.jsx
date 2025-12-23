import { useState, useEffect } from 'react';
import api from '../utils/api';
import { Calendar, Clock, MapPin, XCircle, CheckCircle2, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import PaymentInfo from '../components/PaymentInfo';

const PatientDashboard = () => {
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [selectedApt, setSelectedApt] = useState(null);

    const fetchHistory = async () => {
        try {
            const profile = await api.get('/patients/profile');
            const { data } = await api.get(`/patients/${profile.data._id}/appointments`);
            setAppointments(data);
        } catch (err) {
            setError('Failed to fetch appointments');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchHistory();
    }, []);

    const handleCancel = async (id) => {
        if (!window.confirm('Are you sure you want to cancel this appointment?')) return;

        try {
            await api.delete(`/appointments/${id}`);
            fetchHistory();
        } catch (err) {
            alert(err.response?.data?.message || 'Cancellation failed');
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
        <div className="max-w-4xl mx-auto space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">My Appointments</h1>
                    <p className="text-slate-500 mt-1">Manage and track your healthcare schedule</p>
                </div>
            </div>

            {loading ? (
                <div className="flex justify-center p-24">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
                </div>
            ) : appointments.length === 0 ? (
                <div className="bg-white rounded-3xl p-12 text-center border border-dashed border-slate-200">
                    <Calendar className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                    <h3 className="text-xl font-bold text-slate-900">No appointments yet</h3>
                    <p className="text-slate-500 mt-2">Book your first appointment with a specialist today.</p>
                </div>
            ) : (
                <div className="grid gap-6">
                    {appointments.map((apt) => (
                        <motion.div
                            key={apt._id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6"
                        >
                            <div className="flex gap-6 items-start">
                                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border ${getStatusStyle(apt.status)}`}>
                                    {apt.status === 'confirmed' ? <CheckCircle2 className="w-6 h-6" /> :
                                        apt.status === 'cancelled' ? <XCircle className="w-6 h-6" /> :
                                            <Clock className="w-6 h-6" />}
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-slate-900">Dr. {apt.doctor?.name}</h3>
                                    <p className="text-primary-600 font-medium">{apt.doctor?.specialization}</p>

                                    <div className="flex flex-wrap gap-4 mt-4">
                                        <div className="flex items-center gap-1.5 text-sm text-slate-500">
                                            <Calendar className="w-4 h-4" />
                                            {new Date(apt.appointment_date).toLocaleDateString(undefined, { dateStyle: 'long' })}
                                        </div>
                                        <div className="flex items-center gap-1.5 text-sm text-slate-500">
                                            <Clock className="w-4 h-4" />
                                            {new Date(apt.appointment_date).toLocaleTimeString(undefined, { timeStyle: 'short' })}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="flex flex-col items-end gap-3">
                                <div className="flex items-center gap-4">
                                    <span className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border ${getStatusStyle(apt.status)}`}>
                                        {apt.status}
                                    </span>

                                    {apt.status !== 'cancelled' && apt.status !== 'completed' && (
                                        <button
                                            onClick={() => handleCancel(apt._id)}
                                            className="p-3 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-2xl transition-all"
                                            title="Cancel Appointment"
                                        >
                                            <XCircle className="w-6 h-6" />
                                        </button>
                                    )}
                                </div>
                                {apt.status === 'pending' && (
                                    <div className="flex flex-col items-end gap-2">
                                        <p className="text-[10px] text-amber-600 font-bold bg-amber-50 px-2 py-1 rounded-lg">Payment Pending</p>
                                        <button
                                            onClick={() => setSelectedApt(apt)}
                                            className="text-xs font-bold text-primary-600 hover:underline"
                                        >
                                            View Payment Info
                                        </button>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}

            {/* Payment Modal */}
            <AnimatePresence>
                {selectedApt && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setSelectedApt(null)}
                            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="relative bg-white w-full max-w-lg rounded-3xl shadow-2xl p-8"
                        >
                            <button
                                onClick={() => setSelectedApt(null)}
                                className="absolute right-6 top-6 p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-colors"
                            >
                                <XCircle className="w-5 h-5" />
                            </button>
                            <PaymentInfo />
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default PatientDashboard;
