import { useMemo, useState, useEffect } from 'react';
import { Calendar, CarTaxiFront, ChevronLeft, Clock3, CreditCard, Loader2, Plane, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import LocationPickerComponent from '../components/LocationPickerComponent.jsx';
import { bookingService } from '../services/bookingService.js';
import ridePaymentService from '../services/ridePaymentService.js';
import { estimateDistance } from '../services/locationService.js';

const carTypes = [
  { id: 'mini', name: 'Mini Car', price: 10, passengers: 4 },
  { id: 'sedan', name: 'Premium', price: 14, passengers: 4 },
  { id: 'suv', name: 'Economy', price: 18, passengers: 6 },
];

const airports = [
  { id: 'del', name: 'Indira Gandhi International Airport (DEL)' },
  { id: 'bom', name: 'Chhatrapati Shivaji Maharaj International Airport (BOM)' },
  { id: 'blr', name: 'Kempegowda International Airport (BLR)' },
  { id: 'hyd', name: 'Rajiv Gandhi International Airport (HYD)' },
];

const formatDateValue = (date) => {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const formatTimeValue = (date) => {
  const hours = `${date.getHours()}`.padStart(2, '0');
  const minutes = `${date.getMinutes()}`.padStart(2, '0');
  return `${hours}:${minutes}`;
};

export default function AirportRidePage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const now = useMemo(() => new Date(), []);
  const defaultRideTime = useMemo(() => {
    const time = new Date();
    time.setMinutes(time.getMinutes() + 30);
    return time;
  }, []);

  const [selectedAirport, setSelectedAirport] = useState('');
  const [pickupLocation, setPickupLocation] = useState('');
  const [selectedDate, setSelectedDate] = useState(formatDateValue(defaultRideTime));
  const [selectedTime, setSelectedTime] = useState(formatTimeValue(defaultRideTime));
  const [selectedCar, setSelectedCar] = useState('mini');
  const [paymentOption, setPaymentOption] = useState('confirmation');
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState('');
  const [calculatedDistance, setCalculatedDistance] = useState(0);
  const [distanceLoading, setDistanceLoading] = useState(false);

    // Calculate distance when airport or pickup location changes
  useEffect(() => {
    const calculateDistanceFromPickup = async () => {
      if (!pickupLocation.trim() || !selectedAirport) {
        setCalculatedDistance(0);
        return;
      }

      try {
        setDistanceLoading(true);
        
        // Get airport name
        const airport = airports.find(a => a.id === selectedAirport);
        if (!airport) {
          setCalculatedDistance(0);
          return;
        }

        // Use backend API for accurate distance calculation
        const result = await estimateDistance(pickupLocation.trim(), airport.name);
        if (result && result.distance) {
          setCalculatedDistance(Math.max(result.distance, 5)); // Minimum 5 km
        } else {
          setCalculatedDistance(0);
        }
      } catch (error) {
        console.error('Error calculating distance:', error);
        setCalculatedDistance(0);
      } finally {
        setDistanceLoading(false);
      }
    };

    calculateDistanceFromPickup();
  }, [pickupLocation, selectedAirport]);

  const selectedCarData = carTypes.find(car => car.id === selectedCar);
  const estimatedDistance = calculatedDistance || 0; // Use calculated distance or 0 if not available
  const baseFare = selectedCarData ? selectedCarData.price * estimatedDistance : 0;
  const totalAmount = baseFare;
  const confirmationAmount = totalAmount * 0.2; // 20% advance payment
  const minDate = formatDateValue(now);
  const currentDateTime = new Date();
  const isSameDayBooking = selectedDate === formatDateValue(currentDateTime);
  const minTime = isSameDayBooking ? formatTimeValue(currentDateTime) : '00:00';

  const formatMoney = (value) => `₹${Math.round(value).toLocaleString('en-IN')}`;

  const handleBooking = async () => {
    try {
      // Validation
      if (!selectedAirport) {
        setBookingError('Please select an airport');
        return;
      }
      
      if (!pickupLocation.trim()) {
        setBookingError('Please enter pickup location');
        return;
      }
      
      if (!user) {
        setBookingError('Please login to book a ride');
        navigate('/login');
        return;
      }

      if (!selectedDate || !selectedTime) {
        setBookingError('Please select both travel date and time');
        return;
      }

      const selectedDateTime = new Date(`${selectedDate}T${selectedTime}:00`);
      if (Number.isNaN(selectedDateTime.getTime())) {
        setBookingError('Please select a valid date and time');
        return;
      }

      if (selectedDateTime < new Date()) {
        setBookingError('Pickup time cannot be in the past');
        return;
      }

      setBookingError('');
      setBookingLoading(true);

      const airportName = airports.find(a => a.id === selectedAirport)?.name || selectedAirport;

      const bookingData = {
        pickupLocation: {
          address: pickupLocation.trim(),
          coordinates: null,
        },
        dropLocation: {
          address: airportName,
          coordinates: null,
        },
        scheduledDate: selectedDate,
        scheduledTime: selectedTime,
        cabType: selectedCar,
        distance: estimatedDistance,
        paymentOption: paymentOption,
        passengerDetails: {
          name: user.name || 'Guest',
          phone: user.phone || '',
          email: user.email || '',
        },
      };

      // Create booking
      const bookingResponse = await bookingService.createBooking(bookingData);
      
      if (bookingResponse.success && bookingResponse.data) {
        const booking = bookingResponse.data;
        
        // Prepare payment data
        const paymentAmount = paymentOption === 'confirmation' ? confirmationAmount : totalAmount;
        
        const paymentOrderData = {
          bookingId: booking._id,
          amount: paymentAmount,
          rideType: 'airport',
          pickupLocation: pickupLocation.trim(),
          dropLocation: airportName,
        };

        // Create payment order
        const paymentOrderResponse = await ridePaymentService.createRidePaymentOrder(paymentOrderData);
        
        if (paymentOrderResponse.success && paymentOrderResponse.data) {
          // Initiate Razorpay payment
          await ridePaymentService.initiateRazorpayPayment(
            paymentOrderResponse.data,
            user,
            { rideType: 'airport', distance: estimatedDistance },
            async (paymentData) => {
              // Verify payment
              try {
                const verifyResponse = await ridePaymentService.verifyRidePayment(paymentData);
                if (verifyResponse.success) {
                  // Navigate to booking confirmation page
                  navigate('/profile', { 
                    state: { 
                      bookingId: booking._id,
                      bookingConfirmed: true,
                      message: 'Airport ride booked successfully! Payment completed.' 
                    } 
                  });
                } else {
                  setBookingError('Payment verification failed');
                  setBookingLoading(false);
                }
              } catch (err) {
                setBookingError(err.message || 'Payment verification failed');
                setBookingLoading(false);
              }
            },
            (error) => {
              setBookingError(error || 'Payment failed');
              setBookingLoading(false);
            }
          );
        } else {
          setBookingError('Failed to create payment order');
          setBookingLoading(false);
        }
      } else {
        setBookingError(bookingResponse.message || 'Failed to create booking');
        setBookingLoading(false);
      }
    } catch (error) {
      console.error('Booking error:', error);
      setBookingError(error.message || 'An error occurred while booking');
      setBookingLoading(false);
    }
  };

  return (
    <div className={`min-h-screen font-['Poppins'] transition-colors duration-300 ${isDark ? 'bg-gradient-to-b from-black via-[#05120a] to-black' : 'bg-gradient-to-br from-emerald-50 via-lime-50 to-sky-50'}`}>
      <div className="container mx-auto px-4 py-8 md:py-12">
        <div className="mx-auto max-w-5xl">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <button
                onClick={() => navigate('/')}
                className={`mb-3 inline-flex items-center gap-1 transition-colors ${isDark ? 'text-gray-300 hover:text-white' : 'text-slate-600 hover:text-slate-900'}`}
              >
                <ChevronLeft className="h-5 w-5" />
                <span>Back</span>
              </button>
              <h1 className={`text-2xl font-bold md:text-4xl ${isDark ? 'text-white' : 'text-slate-900'}`}>Airport Ride Booking</h1>
              <p className={`mt-2 text-sm md:text-base ${isDark ? 'text-gray-300' : 'text-slate-600'}`}>
                Real-time date and time selection with instant fare summary.
              </p>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <div className={`rounded-3xl p-6 shadow-2xl lg:col-span-2 ${isDark ? 'border border-gray-800 bg-gray-900/90' : 'border border-emerald-100 bg-white/95'}`}>
              {bookingError && (
                <div className="mb-6 rounded-xl border border-red-400/50 bg-red-500/10 p-4 text-red-500">
                  <p className="text-sm font-medium">{bookingError}</p>
                </div>
              )}

              <div className="mb-5">
                <label className={`mb-2 block text-sm font-semibold ${isDark ? 'text-gray-100' : 'text-slate-900'}`}>Choose Airport</label>
                <div className="relative">
                  <Plane className={`pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 ${isDark ? 'text-gray-400' : 'text-slate-500'}`} />
                  <select
                    value={selectedAirport}
                    onChange={(e) => setSelectedAirport(e.target.value)}
                    className={`w-full rounded-xl border py-3 pl-12 pr-4 transition-all focus:outline-none focus:ring-2 focus:ring-emerald-500 ${isDark ? 'border-gray-700 bg-black/40 text-white' : 'border-slate-200 bg-white text-slate-900'}`}
                  >
                    <option value="">Select airport</option>
                    {airports.map((airport) => (
                      <option key={airport.id} value={airport.id}>{airport.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mb-5">
                <label className={`mb-2 block text-sm font-semibold ${isDark ? 'text-gray-100' : 'text-slate-900'}`}>Pickup Address</label>
                <LocationPickerComponent
                  value={pickupLocation}
                  onChange={(value) => setPickupLocation(value)}
                  onSelectLocation={() => {}}
                  placeholder="Enter pickup location"
                  showMap={false}
                />
              </div>

              <div className="mb-5 grid gap-4 md:grid-cols-2">
                <div>
                  <label className={`mb-2 block text-sm font-semibold ${isDark ? 'text-gray-100' : 'text-slate-900'}`}>Pickup Date</label>
                  <div className="relative">
                    <Calendar className={`pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 ${isDark ? 'text-gray-400' : 'text-slate-500'}`} />
                    <input
                      type="date"
                      min={minDate}
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      className={`w-full rounded-xl border py-3 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-emerald-500 ${isDark ? 'border-gray-700 bg-black/40 text-white' : 'border-slate-200 bg-white text-slate-900'}`}
                    />
                  </div>
                </div>
                <div>
                  <label className={`mb-2 block text-sm font-semibold ${isDark ? 'text-gray-100' : 'text-slate-900'}`}>Pickup Time</label>
                  <div className="relative">
                    <Clock3 className={`pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 ${isDark ? 'text-gray-400' : 'text-slate-500'}`} />
                    <input
                      type="time"
                      value={selectedTime}
                      min={minTime}
                      onChange={(e) => setSelectedTime(e.target.value)}
                      className={`w-full rounded-xl border py-3 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-emerald-500 ${isDark ? 'border-gray-700 bg-black/40 text-white' : 'border-slate-200 bg-white text-slate-900'}`}
                    />
                  </div>
                </div>
              </div>

              <div className="mb-5">
                <label className={`mb-2 block text-sm font-semibold ${isDark ? 'text-gray-100' : 'text-slate-900'}`}>Choose Car</label>
                <div className="grid gap-3 md:grid-cols-3">
                  {carTypes.map((car) => (
                    <button
                      key={car.id}
                      type="button"
                      onClick={() => setSelectedCar(car.id)}
                      className={`rounded-2xl border p-4 text-left transition-all ${selectedCar === car.id ? 'border-emerald-500 bg-emerald-500/10' : isDark ? 'border-gray-700 bg-black/20 hover:border-emerald-500/50' : 'border-slate-200 bg-white hover:border-emerald-400'}`}
                    >
                      <div className="mb-3 flex items-center justify-between">
                        <CarTaxiFront className={`h-6 w-6 ${selectedCar === car.id ? 'text-emerald-500' : isDark ? 'text-gray-400' : 'text-slate-500'}`} />
                        <span className={`rounded-full px-2 py-1 text-xs font-semibold ${selectedCar === car.id ? 'bg-emerald-500 text-white' : isDark ? 'bg-gray-700 text-gray-200' : 'bg-slate-100 text-slate-700'}`}>
                          {car.passengers} seats
                        </span>
                      </div>
                      <p className={`font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>{car.name}</p>
                      <p className="mt-1 text-sm font-semibold text-emerald-500">{formatMoney(car.price)}/km</p>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className={`mb-2 block text-sm font-semibold ${isDark ? 'text-gray-100' : 'text-slate-900'}`}>Payment Option</label>
                <div className="grid gap-3 md:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setPaymentOption('confirmation')}
                    className={`rounded-2xl border p-4 text-left transition-all ${paymentOption === 'confirmation' ? 'border-emerald-500 bg-emerald-500/10' : isDark ? 'border-gray-700 bg-black/20 hover:border-emerald-500/50' : 'border-slate-200 bg-white hover:border-emerald-400'}`}
                  >
                    <div className="mb-1 flex items-center gap-2">
                      <CreditCard className={`h-4 w-4 ${isDark ? 'text-emerald-300' : 'text-emerald-600'}`} />
                      <p className={`font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>20% Advance Payment</p>
                    </div>
                    <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-slate-600'}`}>20% now, 80% later.</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentOption('full')}
                    className={`rounded-2xl border p-4 text-left transition-all ${paymentOption === 'full' ? 'border-emerald-500 bg-emerald-500/10' : isDark ? 'border-gray-700 bg-black/20 hover:border-emerald-500/50' : 'border-slate-200 bg-white hover:border-emerald-400'}`}
                  >
                    <div className="mb-1 flex items-center gap-2">
                      <ShieldCheck className={`h-4 w-4 ${isDark ? 'text-emerald-300' : 'text-emerald-600'}`} />
                      <p className={`font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>Full Payment</p>
                    </div>
                    <p className="text-sm font-medium text-emerald-500">Pay {formatMoney(totalAmount)} now.</p>
                  </button>
                </div>
              </div>
            </div>

            <div className="lg:sticky lg:top-24 lg:self-start">
              <div className={`rounded-3xl border p-6 shadow-2xl ${isDark ? 'border-gray-800 bg-gray-900/90' : 'border-emerald-100 bg-white/95'}`}>
                <h2 className={`mb-4 text-lg font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Fare Summary</h2>

                <div className="space-y-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span className={isDark ? 'text-gray-400' : 'text-slate-600'}>Pickup city</span>
                    <span className={`max-w-[170px] truncate text-right font-medium ${isDark ? 'text-white' : 'text-slate-900'}`}>{pickupLocation || 'Not selected'}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className={isDark ? 'text-gray-400' : 'text-slate-600'}>Airport</span>
                    <span className={`max-w-[170px] truncate text-right font-medium ${isDark ? 'text-white' : 'text-slate-900'}`}>
                      {airports.find((airport) => airport.id === selectedAirport)?.name || 'Not selected'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className={isDark ? 'text-gray-400' : 'text-slate-600'}>Distance</span>
                    <span className={`font-medium ${isDark ? 'text-white' : 'text-slate-900'}`}>
                      {distanceLoading ? (
                        <span className="flex items-center gap-2">
                          <Loader2 className="h-3 w-3 animate-spin" />
                          Calculating...
                        </span>
                      ) : (
                        `${estimatedDistance} km`
                      )}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className={isDark ? 'text-gray-400' : 'text-slate-600'}>Rate</span>
                    <span className={`font-medium ${isDark ? 'text-white' : 'text-slate-900'}`}>{formatMoney(selectedCarData?.price || 0)}/km</span>
                  </div>
                </div>

                <div className={`my-4 h-px ${isDark ? 'bg-gray-700' : 'bg-slate-200'}`} />

                <div className="mb-4 flex items-center justify-between">
                  <span className={`font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>Total Fare</span>
                  <span className="text-2xl font-bold text-emerald-500">{formatMoney(totalAmount)}</span>
                </div>

                {paymentOption === 'confirmation' && (
                  <div className={`mb-5 rounded-xl border p-3 text-sm ${isDark ? 'border-gray-700 bg-black/30' : 'border-slate-200 bg-slate-50'}`}>
                    <div className="mb-1 flex items-center justify-between">
                      <span className={isDark ? 'text-gray-400' : 'text-slate-600'}>Pay now (20%)</span>
                      <span className={`font-medium ${isDark ? 'text-white' : 'text-slate-900'}`}>{formatMoney(confirmationAmount)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className={isDark ? 'text-gray-400' : 'text-slate-600'}>Pay later (80%)</span>
                      <span className={`font-medium ${isDark ? 'text-white' : 'text-slate-900'}`}>{formatMoney(totalAmount - confirmationAmount)}</span>
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleBooking}
                  disabled={bookingLoading}
                  className={`w-full rounded-xl py-4 font-semibold transition-all ${bookingLoading ? 'cursor-not-allowed bg-gray-400 text-gray-200' : 'bg-emerald-500 text-slate-900 hover:bg-emerald-400'}`}
                >
                  <span className="inline-flex items-center gap-2">
                    {bookingLoading && <Loader2 className="h-5 w-5 animate-spin" />}
                    {bookingLoading ? 'Processing...' : `Book Now - Pay ${formatMoney(paymentOption === 'confirmation' ? confirmationAmount : totalAmount)}`}
                  </span>
                </button>

                <p className={`mt-3 text-xs ${isDark ? 'text-gray-400' : 'text-slate-500'}`}>
                  Your selected date and time are live validated against current time.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}