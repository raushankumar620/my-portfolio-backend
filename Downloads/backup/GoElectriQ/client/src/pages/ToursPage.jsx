import { useEffect, useMemo, useState } from 'react';
import { Clock, MapPin } from 'lucide-react';
import { getPackages } from '../services/packageService.js';
import ImageWithFallback from '../components/common/ImageWithFallback.jsx';
import { getPackageImageUrl } from '../utils/imageUrl.js';
import TourBookingModal from '../components/TourBookingModal.jsx';

const defaultImage = 'https://images.unsplash.com/photo-1683669446872-f956fe268beb?w=1080';

function TourCard({ tour, onBook }) {
  const price = tour.basePrice || tour.pricing?.sedan || 0;
  const discountPct = tour.discount?.percentage || 0;
  const originalPrice = discountPct ? Math.round(price / (1 - discountPct / 100)) : null;
  const isTempleTour = tour.type === 'temple_tour';

  return (
    <div className="rounded-2xl overflow-hidden border border-slate-200/80 dark:border-emerald-400/20 bg-white/95 dark:bg-slate-900/95 shadow-[0_10px_28px_rgba(15,23,42,0.08)] dark:shadow-[0_18px_38px_rgba(0,0,0,0.45)] hover:-translate-y-1 hover:shadow-[0_16px_34px_rgba(16,185,129,0.2)] transition-all duration-300">
      <div className="relative h-44 sm:h-48 overflow-hidden">
        <ImageWithFallback
          src={getPackageImageUrl(tour.coverImage, tour.images, defaultImage)}
          alt={tour.title || tour.name}
          className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/35 via-transparent to-transparent" />
      </div>
      <div className="p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span
            className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-[0.08em] ${
              isTempleTour
                ? 'bg-gradient-to-r from-emerald-100 to-cyan-100 text-emerald-800 dark:from-emerald-500/20 dark:to-cyan-500/20 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-400/20'
                : 'bg-gradient-to-r from-blue-100 to-indigo-100 text-blue-800 dark:from-blue-500/20 dark:to-indigo-500/20 dark:text-blue-200 border border-blue-200 dark:border-blue-400/20'
            }`}
          >
            {isTempleTour ? 'Temple Tour' : 'Travel Tour'}
          </span>
        </div>

        <h3 className="font-bold text-base sm:text-lg text-slate-900 dark:text-slate-100 mb-2 line-clamp-2 min-h-[44px]">
          {tour.title || tour.name}
        </h3>

        <div className="flex items-center text-xs sm:text-sm text-slate-500 dark:text-slate-400 mb-3">
          <Clock className="w-4 h-4 mr-1 text-emerald-600 dark:text-emerald-300" />
          <span>{typeof tour.duration === 'object' ? `${tour.duration?.days || 1}d ${tour.duration?.hours || 0}h` : (tour.duration || '1 Day')}</span>
          <span className="mx-2">•</span>
          <MapPin className="w-4 h-4 mr-1 text-cyan-600 dark:text-cyan-300" />
          <span>{tour.location || 'India'}</span>
        </div>

        <div className="flex justify-between items-center gap-3">
          <div className="min-w-0">
            {originalPrice && discountPct ? (
              <>
                <span className="text-xs text-slate-500 dark:text-slate-400 line-through">
                  ₹{originalPrice.toLocaleString()}
                </span>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">
                    ₹{price.toLocaleString()}
                  </span>
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-400/20">
                    {discountPct}% off
                  </span>
                </div>
              </>
            ) : (
              <span className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">
                ₹{price.toLocaleString()}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => onBook({ ...tour, price })}
            className={`px-4 py-2 rounded-lg text-white font-semibold text-sm shrink-0 transition-all duration-300 hover:scale-105 ${
              isTempleTour
                ? 'bg-gradient-to-r from-emerald-500 to-cyan-600 hover:shadow-[0_8px_18px_rgba(16,185,129,0.35)]'
                : 'bg-gradient-to-r from-blue-500 to-indigo-600 hover:shadow-[0_8px_18px_rgba(59,130,246,0.35)]'
            }`}
          >
            Book Now
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ToursPage() {
  const [travelTours, setTravelTours] = useState([]);
  const [templeTours, setTempleTours] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTour, setSelectedTour] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    Promise.all([getPackages('travel_tour'), getPackages('temple_tour')])
      .then(([travelRes, templeRes]) => {
        if (!alive) return;
        setTravelTours(travelRes?.data || []);
        setTempleTours(templeRes?.data || []);
      })
      .catch(() => {
        if (!alive) return;
        setTravelTours([]);
        setTempleTours([]);
      })
      .finally(() => {
        if (!alive) return;
        setLoading(false);
      });

    return () => {
      alive = false;
    };
  }, []);

  const allTours = useMemo(() => {
    const merged = [
      ...(travelTours || []).map((t) => ({ ...t, type: 'travel_tour' })),
      ...(templeTours || []).map((t) => ({ ...t, type: 'temple_tour' })),
    ];

    // Newest first if createdAt exists, otherwise keep as-is
    merged.sort((a, b) => {
      const da = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const db = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return db - da;
    });

    return merged;
  }, [travelTours, templeTours]);

  const handleBookNow = (tour) => {
    setSelectedTour(tour);
    setIsModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-blue-50 to-slate-100 dark:bg-gradient-to-br dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="text-center mb-8">
          <span className="inline-flex items-center rounded-full border border-emerald-300 bg-emerald-100 px-4 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-500/10 dark:text-emerald-300">
            Curated Electric Experiences
          </span>
          <h1 className="mt-3 text-3xl sm:text-4xl font-extrabold bg-gradient-to-r from-emerald-600 via-cyan-600 to-blue-600 bg-clip-text text-transparent mb-2">
            All Tours
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
            Browse all Travel Tours and Temple Tours in one place
          </p>
        </div>

        {loading ? (
          <div className="py-16 text-center text-slate-600 dark:text-slate-400">
            Loading tours...
          </div>
        ) : allTours.length === 0 ? (
          <div className="py-16 text-center text-slate-600 dark:text-slate-400">
            No tours available right now.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {allTours.map((tour) => (
              <TourCard key={tour._id} tour={tour} onBook={handleBookNow} />
            ))}
          </div>
        )}
      </div>

      {selectedTour && (
        <TourBookingModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          tourName={selectedTour.title || selectedTour.name}
          packagePrice={selectedTour.price ?? selectedTour.basePrice ?? 0}
          packageId={selectedTour._id}
        />
      )}
    </div>
  );
}

