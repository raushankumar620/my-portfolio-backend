import { Building2, Plane, MapPin, Palmtree, Church, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const services = [
  {
    icon: Building2,
    title: 'City Ride',
    description: 'Fast and comfortable daily rides within city limits.',
    path: '/cityride',
    tone: 'from-emerald-100 to-lime-50 border-emerald-200',
  },
  {
    icon: Plane,
    title: 'Airport Ride',
    description: 'On-time airport pickup and drop with professional drivers.',
    path: '/airport',
    tone: 'from-sky-100 to-cyan-50 border-sky-200',
  },
  {
    icon: MapPin,
    title: 'Intercity Ride',
    description: 'Safe long-route travel between cities at transparent fares.',
    path: '/intercityride',
    tone: 'from-amber-100 to-orange-50 border-amber-200',
  },
  {
    icon: Palmtree,
    title: 'Travel Tour Packages',
    description: 'Scenic and experience-based tours with electric mobility.',
    path: '/tours',
    tone: 'from-teal-100 to-emerald-50 border-teal-200',
  },
  {
    icon: Church,
    title: 'Temple Tour Packages',
    description: 'Spiritual destinations with curated route planning.',
    path: '/tours',
    tone: 'from-rose-100 to-pink-50 border-rose-200',
  },
];

export default function ServicesPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-emerald-50/60 dark:from-gray-950 dark:via-gray-950 dark:to-gray-900">
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="text-center max-w-3xl mx-auto">
          <p className="inline-flex px-4 py-1 rounded-full text-xs sm:text-sm font-semibold bg-emerald-100 text-emerald-700">
            Electric Mobility Services
          </p>
          <h1 className="mt-4 text-3xl sm:text-4xl md:text-5xl font-bold text-slate-900 dark:text-white leading-tight">
            Choose the right service for your ride
          </h1>
          <p className="mt-4 text-sm sm:text-base text-slate-600 dark:text-slate-300">
            From daily city commute to airport transfer and guided tours, every trip is designed to be smooth, clean, and reliable.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {services.map((service) => {
            const Icon = service.icon;
            return (
              <article
                key={service.title}
                className={`rounded-2xl border bg-gradient-to-br ${service.tone} dark:from-gray-900 dark:to-gray-900 dark:border-white/10 p-5 sm:p-6 shadow-sm hover:shadow-lg transition-shadow`}
              >
                <div className="w-12 h-12 rounded-xl bg-white/90 dark:bg-white/10 flex items-center justify-center">
                  <Icon className="w-6 h-6 text-emerald-600 dark:text-emerald-300" />
                </div>
                <h2 className="mt-4 text-lg sm:text-xl font-semibold text-slate-900 dark:text-white">
                  {service.title}
                </h2>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {service.description}
                </p>
                <button
                  type="button"
                  onClick={() => navigate(service.path)}
                  className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 dark:text-emerald-300 hover:text-blue-600 transition-colors"
                >
                  Explore <ArrowRight size={16} />
                </button>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
