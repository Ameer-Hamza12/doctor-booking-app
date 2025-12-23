import { useState, useEffect } from 'react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { Search, Filter, Stethoscope, Calendar as CalIcon, Clock, ChevronRight, X, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import PaymentInfo from '../components/PaymentInfo';

const DoctorList = () => {
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({ specialization: '', name: '' });
    const [selectedDoctor, setSelectedDoctor] = useState(null);
    const [bookingDate, setBookingDate] = useState('');
    const [notes, setNotes] = useState('');
    const [bookingLoading, setBookingLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    const { user } = useAuth();

    const fetchDoctors = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams(filters).toString();
            const { data } = await api.get(`/doctors/available?${params}`);
            setDoctors(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDoctors();
    }, [filters]);

    const handleBook = async (e) => {
        e.preventDefault();
        setBookingLoading(true);
        setMessage({ type: '', text: '' });

        try {
            if (!user || user.role !== 'patient') {
                setMessage({ type: 'error', text: 'Only registered patients can book appointments.' });
                setBookingLoading(false);
                return;
            }

            const profile = await api.get(`/patients/profile`);
            const patientId = profile.data._id;

            await api.post('/appointments', {
                doctorId: selectedDoctor._id,
                patientId: patientId,
                appointmentDate: bookingDate,
                notes
            });

            setMessage({ type: 'success', text: 'Appointment booked successfully!' });
        } catch (err) {
            setMessage({ type: 'error', text: err.response?.data?.message || 'Booking failed' });
        } finally {
            setBookingLoading(false);
        }
    };

    return (
        <div className="space-y-8">
            {/* Header & Filters */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Available Specialists</h1>
                    <p className="text-slate-500 mt-1">Found {doctors.length} results matching your criteria</p>
                </div>

                <div className="flex flex-wrap gap-4">
                    <div className="relative flex-1 md:w-64">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search by name..."
                            className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-primary-500 transition-all outline-none"
                            value={filters.name}
                            onChange={(e) => setFilters({ ...filters, name: e.target.value })}
                        />
                    </div>
                    <div className="relative flex-1 md:w-64">
                        <Filter className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Specialization..."
                            className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-primary-500 transition-all outline-none"
                            value={filters.specialization}
                            onChange={(e) => setFilters({ ...filters, specialization: e.target.value })}
                        />
                    </div>
                </div>
            </div>

            {loading ? (
                <div className="flex items-center justify-center p-24">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {doctors.map((doctor) => (
                        <motion.div
                            key={doctor._id}
                            layoutId={doctor._id}
                            className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-xl transition-all group"
                        >
                            <div className="flex items-start gap-4 mb-6">
                                <div className="w-16 h-16 bg-primary-50 rounded-2xl flex items-center justify-center text-primary-600 group-hover:bg-primary-600 group-hover:text-white transition-colors">
                                    <Stethoscope className="w-8 h-8" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-slate-900">{doctor.name}</h3>
                                    <p className="text-primary-600 font-medium">{doctor.specialization}</p>
                                </div>
                            </div>

                            <div className="space-y-3 mb-8">
                                <div className="flex items-center gap-2 text-sm text-slate-500">
                                    <Clock className="w-4 h-4" />
                                    <span>Next available: Today</span>
                                </div>
                                <div className="flex items-center gap-2 text-sm text-slate-500">
                                    <CalIcon className="w-4 h-4" />
                                    <span>Mon - Fri, 9:00 AM - 5:00 PM</span>
                                </div>
                            </div>

                            <button
                                onClick={() => setSelectedDoctor(doctor)}
                                className="w-full bg-slate-50 text-slate-900 py-3 rounded-xl font-bold flex items-center justify-center gap-2 group-hover:bg-primary-600 group-hover:text-white transition-all"
                            >
                                Book Appointment
                                <ChevronRight className="w-4 h-4" />
                            </button>
                        </motion.div>
                    ))}
                </div>
            )}

            {/* Booking Modal */}
            <AnimatePresence>
                {selectedDoctor && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setSelectedDoctor(null)}
                            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="relative bg-white w-full max-w-lg rounded-3xl shadow-2xl p-8"
                        >
                            <button
                                onClick={() => setSelectedDoctor(null)}
                                className="absolute right-6 top-6 p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>

                            <div className="mb-8">
                                <h2 className="text-2xl font-bold text-slate-900">Book Appointment</h2>
                                <p className="text-slate-500">With {selectedDoctor.name}</p>
                            </div>

                            {message.text && (
                                <div className={`mb-6 p-4 rounded-2xl flex items-center gap-3 text-sm font-medium ${message.type === 'success' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'
                                    }`}>
                                    <p>{message.text}</p>
                                </div>
                            )}

                            {message.type === 'success' ? (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                >
                                    <div className="mb-6 p-6 rounded-3xl bg-green-50 text-green-700 border border-green-100 flex items-center gap-4">
                                        <div className="w-12 h-12 bg-green-100 rounded-2xl flex items-center justify-center shrink-0">
                                            <CheckCircle2 className="w-6 h-6" />
                                        </div>
                                        <div>
                                            <p className="font-bold text-lg">Slot Reserved!</p>
                                            <p className="text-sm opacity-90">{message.text}</p>
                                        </div>
                                    </div>
                                    <PaymentInfo />
                                    <button
                                        onClick={() => setSelectedDoctor(null)}
                                        className="w-full mt-6 bg-slate-900 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2"
                                    >
                                        Done
                                    </button>
                                </motion.div>
                            ) : (
                                <form onSubmit={handleBook} className="space-y-6">
                                    <div className="space-y-2">
                                        <label className="text-sm font-bold text-slate-700">Preferred Date & Time</label>
                                        <input
                                            type="datetime-local"
                                            required
                                            value={bookingDate}
                                            onChange={(e) => setBookingDate(e.target.value)}
                                            className="w-full px-4 py-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-primary-500 transition-all font-medium"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-sm font-bold text-slate-700">Notes for Doctor</label>
                                        <textarea
                                            rows="3"
                                            value={notes}
                                            onChange={(e) => setNotes(e.target.value)}
                                            className="w-full px-4 py-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-primary-500 transition-all font-medium resize-none"
                                            placeholder="Describe your symptoms or reason for visit..."
                                        />
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={bookingLoading}
                                        className="w-full bg-primary-600 text-white py-4 rounded-2xl font-bold text-lg hover:bg-primary-700 transition-all shadow-lg shadow-primary-200 disabled:opacity-50"
                                    >
                                        {bookingLoading ? 'Processing...' : 'Confirm Appointment'}
                                    </button>
                                </form>
                            )}
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default DoctorList;
