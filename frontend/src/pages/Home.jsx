import { Link } from 'react-router-dom';
import { Shield, Clock, Search, Star } from 'lucide-react';
import { motion } from 'framer-motion';

const Home = () => {
    return (
        <div className="space-y-24 pb-20">
            {/* Hero Section */}
            <section className="relative overflow-hidden pt-12">
                <div className="max-w-4xl mx-auto text-center space-y-8">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                    >
                        <span className="inline-block px-4 py-1.5 rounded-full bg-primary-50 text-primary-600 font-semibold text-sm mb-4">
                            Your Health, Simplified
                        </span>
                        <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-slate-900">
                            Book Your Next <br />
                            <span className="text-primary-600 underline decoration-primary-200">Doctor Appointment</span> Instantly
                        </h1>
                        <p className="mt-6 text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed">
                            Connect with top-rated specialists, manage your health history, and book appointments in seconds. All in one secure place.
                        </p>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.2 }}
                        className="flex flex-wrap justify-center gap-4 pt-4"
                    >
                        <Link to="/doctors" className="bg-primary-600 text-white px-8 py-4 rounded-2xl font-bold text-lg hover:bg-primary-700 transition-all shadow-xl shadow-primary-200 hover:-translate-y-1">
                            Find a Doctor Now
                        </Link>
                    </motion.div>
                </div>
            </section>

            {/* Stats/Trust */}
            <section className="grid grid-cols-1 md:grid-cols-3 gap-8 container mx-auto px-4">
                {[
                    { icon: Shield, title: "Verified Doctors", desc: "Every professional is thoroughly vetted and board-certified." },
                    { icon: Clock, title: "Instant Booking", desc: "No more long wait times or phone calls. Book in 2 minutes." },
                    { icon: Star, title: "Patient Reviews", desc: "Real feedback from real patients to help you choose." }
                ].map((item, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.5, delay: i * 0.1 + 0.5 }}
                        className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow group"
                    >
                        <div className="w-12 h-12 bg-primary-50 rounded-2xl flex items-center justify-center text-primary-600 mb-6 group-hover:scale-110 transition-transform">
                            <item.icon className="w-6 h-6" />
                        </div>
                        <h3 className="text-xl font-bold mb-3">{item.title}</h3>
                        <p className="text-slate-600 leading-relaxed">{item.desc}</p>
                    </motion.div>
                ))}
            </section>
        </div>
    );
};

export default Home;
