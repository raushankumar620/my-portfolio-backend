import React, { useState, useEffect, useMemo, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Home,
  MapPin,
  Briefcase,
  Calendar,
  Clock,
  ChevronRight,
  Star,
  Zap,
  Leaf,
  Wallet,
  UserCheck,
  Check,
  Facebook,
  Twitter,
  Instagram,
  Plane,
  Moon,
  Sun,
  User,
  Loader,
  Locate,
  X,
  MessageSquare,
  Building,
  Navigation,
} from "lucide-react";import { useTheme } from "../../context/ThemeContext.jsx";
import { getPackages } from "../../services/packageService.js";
import { getAllFeedback } from "../../services/feedbackService.js";
import TourBookingModal from "../TourBookingModal.jsx";
import LocationPickerComponent from "../LocationPickerComponent.jsx";
import Footer from "../Footer.jsx";
import { estimateDistance, formatDistance, formatDuration, calculateFare } from "../../services/googleMapsService.js";

const DEFAULT_AVATAR = '/review/image.png';

const ReviewAvatar = ({ profileImage, name, darkMode }) => {
  const [imageError, setImageError] = useState(false);
  const [showDefault, setShowDefault] = useState(!profileImage);

  return (
    <div className="flex-shrink-0">
      {!showDefault && profileImage ? (
        <img
          src={profileImage}
          alt={name}
          className="w-12 h-12 rounded-full object-cover border-2 border-emerald-200 dark:border-emerald-400/30"
          onError={() => {
            setShowDefault(true);
            setImageError(true);
          }}
        />
      ) : (
        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-400 to-blue-600 flex items-center justify-center border-2 border-emerald-200 dark:border-emerald-400/30 overflow-hidden">
          <img
            src={DEFAULT_AVATAR}
            alt="default"
            className="w-full h-full object-cover"
            onError={(e) => {
              e.target.style.display = 'none';
              e.target.parentElement.innerHTML = '<User size={16} className="text-white" />';
            }}
          />
        </div>
      )}
    </div>
  );
};

const GoelectriqLanding = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const darkMode = theme === "dark";

  const locationSearchOptions = useMemo(
    () => ({
      locationBias: { lat: 26.9124, lng: 75.7873 },
      radius: 50000,
      components: "country:in",
      language: "en",
    }),
    [],
  );

  const [templateTours, setTemplateTours] = useState([]);
  const [travelTours, setTravelTours] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loadingTours, setLoadingTours] = useState(true);
  const [loadingTravelTours, setLoadingTravelTours] = useState(true);
  const [loadingReviews, setLoadingReviews] = useState(true);
  const [toursError, setToursError] = useState(null);
  const [travelToursError, setTravelToursError] = useState(null);
  const [reviewsError, setReviewsError] = useState(null);
  const [templeMobileIndex, setTempleMobileIndex] = useState(0);
  const [travelMobileIndex, setTravelMobileIndex] = useState(0);

  // Booking Form State
  const [rideType, setRideType] = useState("Local Ride");
  const [pickupLocation, setPickupLocation] = useState("");
  const [destination, setDestination] = useState("");
  const [bookingDate, setBookingDate] = useState("");
  const [bookingTime, setBookingTime] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [isDetectingLocation, setIsDetectingLocation] = useState(false);
  const [isDetectingDestination, setIsDetectingDestination] = useState(false);

  // Distance & Fare Calculation State
  const [distance, setDistance] = useState(null);
  const [duration, setDuration] = useState(null);
  const [estimatedFare, setEstimatedFare] = useState(null);
  const [isCalculatingDistance, setIsCalculatingDistance] = useState(false);
  const [distanceError, setDistanceError] = useState(null);

  // Tour Booking Modal State
  const [isTourModalOpen, setIsTourModalOpen] = useState(false);
  const [selectedTour, setSelectedTour] = useState({
    name: "",
    price: 0,
    id: null,
  });
  const [isTourDetailsModalOpen, setIsTourDetailsModalOpen] = useState(false);
  const [selectedTourDetails, setSelectedTourDetails] = useState(null);
  const templeToursSliderRef = useRef(null);
  const travelToursSliderRef = useRef(null);
  const templeTouchStartXRef = useRef(null);
  const travelTouchStartXRef = useRef(null);

  const scrollToSection = (sectionId) => {
    const section = document.getElementById(sectionId);
    if (section) {
      section.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  useEffect(() => {
    const hashSection = location.hash ? location.hash.slice(1) : "";
    const storedSection =
      sessionStorage.getItem("goelectriq-scroll-target") || "";
    const targetSection =
      hashSection || location.state?.scrollTo || storedSection;
    if (!targetSection) {
      return;
    }

    const timer = setTimeout(() => {
      const section = document.getElementById(targetSection);
      if (section) {
        section.scrollIntoView({ behavior: "smooth", block: "start" });
      }

      sessionStorage.removeItem("goelectriq-scroll-target");

      // Clean old state-based navigation while preserving hash-based deep links.
      if (location.state?.scrollTo && !hashSection) {
        navigate(location.pathname, { replace: true, state: {} });
      }
    }, 100);

    return () => clearTimeout(timer);
  }, [location.hash, location.pathname, location.state, navigate]);

  // Handle Book Tour button click
  const handleBookTourClick = (tour) => {
    setSelectedTour({
      name: tour.title,
      price: tour.basePrice || tour.pricing?.sedan || 0,
      id: tour._id || tour.id,
    });
    setIsTourModalOpen(true);
  };

  const handleTourDetailsClick = (tour) => {
    setSelectedTourDetails(tour);
    setIsTourDetailsModalOpen(true);
  };

  const handleCloseTourDetailsModal = () => {
    setIsTourDetailsModalOpen(false);
    setSelectedTourDetails(null);
  };

  const handleBookFromDetails = () => {
    if (!selectedTourDetails) {
      return;
    }
    handleBookTourClick(selectedTourDetails);
    handleCloseTourDetailsModal();
  };

  // Close tour booking modal
  const handleCloseTourModal = () => {
    setIsTourModalOpen(false);
    setSelectedTour({ name: "", price: 0, id: null });
  };

  // Fetch temple tour packages
  useEffect(() => {
    const fetchTempleTours = async () => {
      try {
        setLoadingTours(true);
        const response = await getPackages("temple_tour");
        if (response.success && response.data) {
          setTemplateTours(response.data);
        }
      } catch (error) {
        console.warn("Temple tours fetch failed:", error.message);
        setToursError(error.message || "Failed to load temple tours");
      } finally {
        setLoadingTours(false);
      }
    };
    fetchTempleTours();
  }, []);

  // Fetch travel tour packages
  useEffect(() => {
    const fetchTravelTours = async () => {
      try {
        setLoadingTravelTours(true);
        const response = await getPackages("travel_tour");
        if (response.success && response.data) {
          setTravelTours(response.data);
        }
      } catch (error) {
        console.warn("Travel tours fetch failed:", error.message);
        setTravelToursError(error.message || "Failed to load travel tours");
      } finally {
        setLoadingTravelTours(false);
      }
    };
    fetchTravelTours();
  }, []);

  useEffect(() => {
    const slider = templeToursSliderRef.current;
    if (!slider || templateTours.length < 2) {
      return;
    }

    let frameId;
    let lastTimestamp;
    let isPaused = false;
    const speedPxPerSecond = 70;

    const animate = (timestamp) => {
      if (lastTimestamp === undefined) {
        lastTimestamp = timestamp;
      }

      const deltaSeconds = (timestamp - lastTimestamp) / 1000;
      lastTimestamp = timestamp;

      if (window.innerWidth >= 768 && !isPaused) {
        const maxLoopWidth = slider.scrollWidth / 2;
        slider.scrollLeft += speedPxPerSecond * deltaSeconds;

        if (slider.scrollLeft >= maxLoopWidth) {
          slider.scrollLeft -= maxLoopWidth;
        }
      }

      frameId = window.requestAnimationFrame(animate);
    };

    const onMouseEnter = () => {
      isPaused = true;
    };

    const onMouseLeave = () => {
      isPaused = false;
    };

    slider.addEventListener("mouseenter", onMouseEnter);
    slider.addEventListener("mouseleave", onMouseLeave);
    frameId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(frameId);
      slider.removeEventListener("mouseenter", onMouseEnter);
      slider.removeEventListener("mouseleave", onMouseLeave);
    };
  }, [templateTours]);

  useEffect(() => {
    if (templateTours.length === 0) {
      setTempleMobileIndex(0);
      return;
    }

    setTempleMobileIndex((prev) =>
      prev >= templateTours.length ? 0 : prev,
    );
  }, [templateTours]);

  useEffect(() => {
    if (templateTours.length < 2 || window.innerWidth >= 768) {
      return;
    }

    const intervalId = setInterval(() => {
      setTempleMobileIndex((prev) => (prev + 1) % templateTours.length);
    }, 3000);

    return () => clearInterval(intervalId);
  }, [templateTours]);

  // Auto-scroll temple tours on desktop
  useEffect(() => {
    const slider = templeToursSliderRef.current;
    if (!slider || templateTours.length < 2) {
      return;
    }

    const autoSlideTempleTours = () => {
      if (window.innerWidth < 768) {
        return;
      }

      const maxLoopWidth = slider.scrollWidth / 2;
      const slideStep = 230;

      if (slider.scrollLeft >= maxLoopWidth - slideStep) {
        slider.scrollTo({ left: 0, behavior: "auto" });
      }

      slider.scrollBy({ left: slideStep, behavior: "smooth" });
    };

    const intervalId = setInterval(autoSlideTempleTours, 1000);

    return () => clearInterval(intervalId);
  }, [templateTours]);

  useEffect(() => {
    const slider = travelToursSliderRef.current;
    if (!slider || travelTours.length < 2) {
      return;
    }

    const autoSlideTravelTours = () => {
      if (window.innerWidth < 768) {
        return;
      }

      const maxLoopWidth = slider.scrollWidth / 2;
      const slideStep = 230;

      if (slider.scrollLeft >= maxLoopWidth - slideStep) {
        slider.scrollTo({ left: 0, behavior: "auto" });
      }

      slider.scrollBy({ left: slideStep, behavior: "smooth" });
    };

    const intervalId = setInterval(autoSlideTravelTours, 1000);

    return () => clearInterval(intervalId);
  }, [travelTours]);

  // Fetch traveler reviews
  useEffect(() => {
    const fetchReviews = async () => {
      try {
        setLoadingReviews(true);
        const response = await getAllFeedback({ page: 1, limit: 3 });
        if (response.success && response.data?.feedback) {
          // Filter feedback that has ratings
          const ratedFeedback = response.data.feedback.filter(
            (fb) => fb.rating,
          );
          setReviews(ratedFeedback.slice(0, 3)); // Limit to 3 reviews
        }
      } catch (error) {
        console.warn("Reviews fetch failed:", error.message);
        setReviewsError(error.message || "Failed to load reviews");
      } finally {
        setLoadingReviews(false);
      }
    };
    fetchReviews();
  }, []);

  // Initialize default date and time
  useEffect(() => {
    const today = new Date().toISOString().split("T")[0];
    const now = new Date().toTimeString().slice(0, 5);
    setBookingDate(today);
    setBookingTime(now);
  }, []);

  // Calculate distance when pickup or destination changes
  useEffect(() => {
    const calculateDistance = async () => {
      // Don't calculate if either location is too short
      if (!pickupLocation.trim() || pickupLocation.trim().length < 3) {
        setDistance(null);
        setDuration(null);
        setEstimatedFare(null);
        setDistanceError(null);
        return;
      }

      if (!destination.trim() || destination.trim().length < 3) {
        setDistance(null);
        setDuration(null);
        setEstimatedFare(null);
        setDistanceError(null);
        return;
      }

      try {
        setIsCalculatingDistance(true);
        setDistanceError(null);
        console.log("📏 Calculating distance between:", pickupLocation, "and", destination);

        const result = await estimateDistance(pickupLocation, destination);
        
        setDistance(result.distance);
        setDuration(result.duration);

        // Calculate fare based on distance and ride type
        // Map display names to fare calculator types
        const getRideTypeForCalculation = (displayType) => {
          const typeMap = {
            "Local Ride": "City",
            "Intercity Ride": "InterCity",
            "Airport": "AirportRide",
            "Temple Tour": "City",
          };
          return typeMap[displayType] || "City";
        };
        const fare = calculateFare(result.distance, getRideTypeForCalculation(rideType));
        setEstimatedFare(fare);

        console.log("✅ Distance calculated successfully:", {
          distance: result.distance,
          duration: result.duration,
          fare: fare.totalFare,
        });
      } catch (error) {
        console.error("❌ Distance calculation failed:", error.message);
        setDistanceError(error.message);
        setDistance(null);
        setDuration(null);
        setEstimatedFare(null);
      } finally {
        setIsCalculatingDistance(false);
      }
    };

    // Debounce the distance calculation
    const debounceTimer = setTimeout(() => {
      calculateDistance();
    }, 800);

    return () => clearTimeout(debounceTimer);
  }, [pickupLocation, destination, rideType]);

  // Handle search rides
  const handleSearchRides = () => {
    if (!pickupLocation.trim() || !destination.trim()) {
      alert("Please enter both pickup location and destination");
      return;
    }

    if (!distance || !duration) {
      alert("Please wait for distance calculation to complete");
      return;
    }

    setIsSearching(true);
    console.log("🚗 Searching rides with:", {
      rideType,
      pickupLocation,
      destination,
      bookingDate,
      bookingTime,
      distance,
      duration,
      estimatedFare: estimatedFare?.totalFare,
    });

    // Simulate search delay
    setTimeout(() => {
      // Navigate to booking page or open modal with search results
      alert(
        `${rideType} Ride: ${pickupLocation} → ${destination}\nDistance: ${formatDistance(distance)}\nDuration: ${formatDuration(duration)}\nEstimated Fare: ₹${estimatedFare?.totalFare || 0}`,
      );
      setIsSearching(false);
      // TODO: Navigate to booking page with ride details
      // navigate('/search-rides', { state: { rideType, pickupLocation, destination, bookingDate, bookingTime, distance, duration, estimatedFare } })
    }, 500);
  };

  // Get today's date formatted
  const getTodayFormatted = () => {
    const today = new Date();
    return today.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  // Get current time formatted
  const getCurrentTimeFormatted = () => {
    const now = new Date();
    return now.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const pricingPlans = [
    {
      id: "weekly-pulse",
      name: "Weekly Pulse",
      price: "₹899",
      period: "/week",
      cta: "Select Plan",
      featured: false,
      features: [
        "15 city rides included",
        "Priority scheduling",
        "Peak-hour discount support",
      ],
    },
    {
      id: "elite-infinite",
      name: "Elite Infinite",
      price: "₹2,499",
      period: "/month",
      cta: "Join Elite",
      featured: true,
      features: [
        "Unlimited city rides",
        "3 airport transfers",
        "Premium support + VIP captains",
      ],
    },
    {
      id: "flux-team",
      name: "Flux Team",
      price: "Custom",
      period: "",
      cta: "Contact Sales",
      featured: false,
      features: [
        "Centralized billing",
        "Carbon offset reports",
        "Team dashboard + policy controls",
      ],
    },
  ];

  const howItWorksSteps = [
    {
      step: "01",
      title: "Add Pickup & Drop",
      description:
        "Set your pickup and destination using search or quick location detect.",
      icon: MapPin,
    },
    {
      step: "02",
      title: "Schedule Your Ride",
      description:
        "Pick ride type, date, and time that works best for your journey.",
      icon: Calendar,
    },
    {
      step: "03",
      title: "Confirm & Go",
      description:
        "Confirm booking, meet your captain, and enjoy a smooth electric ride.",
      icon: UserCheck,
    },
  ];

  const desktopTempleTours =
    templateTours.length > 1 ? [...templateTours, ...templateTours] : templateTours;
  const desktopTravelTours =
    travelTours.length > 1 ? [...travelTours, ...travelTours] : travelTours;

  const renderTempleTourCard = (tour, key, className) => (
    <div
      key={key}
      className={`${className} h-[355px] md:h-[370px] snap-start rounded-2xl overflow-hidden ${darkMode ? "border-gray-700" : "border-gray-100"} border shadow-lg hover:shadow-2xl hover:scale-[1.02] transition transform group cursor-pointer duration-300 flex flex-col`}
    >
      <div className="relative h-36 md:h-40">
        <img
          src={
            tour.coverImage ||
            "https://images.unsplash.com/photo-1600100397608-f010e423b971?auto=format&fit=crop&q=80&w=400"
          }
          alt={tour.title}
          className="w-full h-full object-cover group-hover:scale-105 transition transform duration-300"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/45 to-transparent"></div>
        <div className="absolute top-3 right-3 bg-gradient-to-r from-blue-500 to-emerald-600 text-white px-2.5 py-1 rounded-full text-[10px] font-bold shadow-lg">
          ₹{tour.basePrice || tour.pricing?.sedan || 0}
        </div>
      </div>
      <div
        className={`p-4 ${darkMode ? "bg-gray-800" : "bg-white"} transition-colors duration-300 flex-1 flex flex-col`}
      >
        <div
          className={`flex flex-wrap gap-2 text-[10px] font-bold uppercase mb-2 ${darkMode ? "text-gray-400" : "text-gray-600"}`}
        >
          <span
            className={`flex items-center ${darkMode ? "bg-gray-700" : "bg-gray-100"} px-2 py-1 rounded transition-colors duration-300`}
          >
            <Clock size={11} className="mr-1" />
            {typeof tour.duration === "object" && (tour.duration?.days !== undefined || tour.duration?.hours !== undefined)
              ? `${tour.duration.days || 1}d ${tour.duration.hours || 0}h`
              : typeof tour.duration === "string" ? tour.duration : "4 Hours"}
          </span>
          <span
            className={`flex items-center ${darkMode ? "bg-gray-700" : "bg-gray-100"} px-2 py-1 rounded transition-colors duration-300`}
          >
            <UserCheck size={11} className="mr-1" /> 4 Seater
          </span>
        </div>
        <h4
          className={`font-bold text-sm md:text-base ${darkMode ? "text-gray-100" : "text-gray-900"} transition-colors duration-300 line-clamp-1`}
        >
          {tour.title}
        </h4>
        <p
          className={`${darkMode ? "text-gray-400" : "text-gray-500"} text-xs mt-2 leading-relaxed transition-colors duration-300 line-clamp-2`}
        >
          {tour.shortDescription ||
            tour.description ||
            "Visit Hawa Mahal, City Palace, and Jantar Mantar in pure electric comfort."}
        </p>
        <div className="mt-auto pt-4 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => handleTourDetailsClick(tour)}
            className={`py-2.5 rounded-lg font-bold text-sm border transition ${
              darkMode
                ? "border-gray-600 text-gray-100 hover:bg-gray-700"
                : "border-gray-300 text-gray-800 hover:bg-gray-100"
            }`}
          >
            Details
          </button>
          <button
            type="button"
            onClick={() => handleBookTourClick(tour)}
            className="py-2.5 bg-gradient-to-r from-blue-500 to-emerald-600 text-white rounded-lg font-bold text-sm hover:shadow-lg transition transform hover:scale-[1.02]"
          >
            Book Now
          </button>
        </div>
      </div>
    </div>
  );

  const renderTravelTourCard = (tour, key, className) => (
    <div
      key={key}
      className={`${className} h-[355px] md:h-[370px] snap-start rounded-2xl overflow-hidden ${darkMode ? "border-gray-700" : "border-gray-100"} border shadow-lg hover:shadow-2xl hover:scale-[1.02] transition transform group cursor-pointer duration-300 flex flex-col`}
    >
      <div className="relative h-36 md:h-40">
        <img
          src={
            tour.coverImage ||
            "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&q=80&w=400"
          }
          alt={tour.title}
          className="w-full h-full object-cover group-hover:scale-105 transition transform duration-300"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/45 to-transparent"></div>
        <div className="absolute top-3 right-3 bg-gradient-to-r from-blue-500 to-emerald-600 text-white px-2.5 py-1 rounded-full text-[10px] font-bold shadow-lg">
          ₹{tour.basePrice || tour.pricing?.sedan || 0}
        </div>
      </div>
      <div
        className={`p-4 ${darkMode ? "bg-gray-800" : "bg-white"} transition-colors duration-300 flex-1 flex flex-col`}
      >
        <div
          className={`flex flex-wrap gap-2 text-[10px] font-bold uppercase mb-2 ${darkMode ? "text-gray-400" : "text-gray-600"}`}
        >
          <span
            className={`flex items-center ${darkMode ? "bg-gray-700" : "bg-gray-100"} px-2 py-1 rounded transition-colors duration-300`}
          >
            <Clock size={11} className="mr-1" />
            {typeof tour.duration === "object" && (tour.duration?.days !== undefined || tour.duration?.hours !== undefined)
              ? `${tour.duration.days || 1}d ${tour.duration.hours || 0}h`
              : typeof tour.duration === "string" ? tour.duration : "2 Days"}
          </span>
          <span
            className={`flex items-center ${darkMode ? "bg-gray-700" : "bg-gray-100"} px-2 py-1 rounded transition-colors duration-300`}
          >
            <UserCheck size={11} className="mr-1" /> Group Tour
          </span>
        </div>
        <h4
          className={`font-bold text-sm md:text-base ${darkMode ? "text-gray-100" : "text-gray-900"} transition-colors duration-300 line-clamp-1`}
        >
          {tour.title}
        </h4>
        <p
          className={`${darkMode ? "text-gray-400" : "text-gray-500"} text-xs mt-2 leading-relaxed transition-colors duration-300 line-clamp-2`}
        >
          {tour.shortDescription ||
            tour.description ||
            "Experience the best travel destinations with sustainable electric mobility."}
        </p>
        <div className="mt-auto pt-4 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => handleTourDetailsClick(tour)}
            className={`py-2.5 rounded-lg font-bold text-sm border transition ${
              darkMode
                ? "border-gray-600 text-gray-100 hover:bg-gray-700"
                : "border-gray-300 text-gray-800 hover:bg-gray-100"
            }`}
          >
            Details
          </button>
          <button
            type="button"
            onClick={() => handleBookTourClick(tour)}
            className="py-2.5 bg-gradient-to-r from-blue-500 to-emerald-600 text-white rounded-lg font-bold text-sm hover:shadow-lg transition transform hover:scale-[1.02]"
          >
            Book Now
          </button>
        </div>
      </div>
    </div>
  );

  const showNextTempleMobileCard = () => {
    if (templateTours.length < 2) {
      return;
    }
    setTempleMobileIndex((prev) => (prev + 1) % templateTours.length);
  };

  const showPrevTempleMobileCard = () => {
    if (templateTours.length < 2) {
      return;
    }
    setTempleMobileIndex(
      (prev) => (prev - 1 + templateTours.length) % templateTours.length,
    );
  };

  const showNextTravelMobileCard = () => {
    if (travelTours.length < 2) {
      return;
    }
    setTravelMobileIndex((prev) => (prev + 1) % travelTours.length);
  };

  const showPrevTravelMobileCard = () => {
    if (travelTours.length < 2) {
      return;
    }
    setTravelMobileIndex(
      (prev) => (prev - 1 + travelTours.length) % travelTours.length,
    );
  };

  const handleTempleTouchStart = (event) => {
    templeTouchStartXRef.current = event.touches[0]?.clientX ?? null;
  };

  const handleTempleTouchEnd = (event) => {
    if (templeTouchStartXRef.current === null) {
      return;
    }

    const touchEndX = event.changedTouches[0]?.clientX ?? templeTouchStartXRef.current;
    const deltaX = touchEndX - templeTouchStartXRef.current;
    const swipeThreshold = 40;

    if (deltaX > swipeThreshold) {
      showPrevTempleMobileCard();
    } else if (deltaX < -swipeThreshold) {
      showNextTempleMobileCard();
    }

    templeTouchStartXRef.current = null;
  };

  const handleTravelTouchStart = (event) => {
    travelTouchStartXRef.current = event.touches[0]?.clientX ?? null;
  };

  const handleTravelTouchEnd = (event) => {
    if (travelTouchStartXRef.current === null) {
      return;
    }

    const touchEndX = event.changedTouches[0]?.clientX ?? travelTouchStartXRef.current;
    const deltaX = touchEndX - travelTouchStartXRef.current;
    const swipeThreshold = 40;

    if (deltaX > swipeThreshold) {
      showPrevTravelMobileCard();
    } else if (deltaX < -swipeThreshold) {
      showNextTravelMobileCard();
    }

    travelTouchStartXRef.current = null;
  };

  const detectCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      return;
    }

    setIsDetectingLocation(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const { getReverseGeocodedAddress } = await import('../../services/googleMapsService.js');
          const address = await getReverseGeocodedAddress(latitude, longitude);
          setPickupLocation(address);
        } catch (error) {
          console.error('Location detection error:', error);
          setPickupLocation(`${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
        } finally {
          setIsDetectingLocation(false);
        }
      },
      (error) => {
        console.error("Error getting location:", error);
        let errorMessage = "Unable to detect location";
        if (error.code === error.PERMISSION_DENIED) {
          errorMessage =
            "Please allow location access in your browser settings";
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          errorMessage = "Location information is unavailable";
        } else if (error.code === error.TIMEOUT) {
          errorMessage = "Location request timed out";
        }
        alert(errorMessage);
        setIsDetectingLocation(false);
      },
    );
  };

  const detectDestinationLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      return;
    }

    setIsDetectingDestination(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const { getReverseGeocodedAddress } = await import('../../services/googleMapsService.js');
          const address = await getReverseGeocodedAddress(latitude, longitude);
          setDestination(address);
        } catch (error) {
          console.error('Location detection error:', error);
          setDestination(`${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
        } finally {
          setIsDetectingDestination(false);
        }
      },
      (error) => {
        console.error("Error getting location:", error);
        let errorMessage = "Unable to detect location";
        if (error.code === error.PERMISSION_DENIED) {
          errorMessage =
            "Please allow location access in your browser settings";
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          errorMessage = "Location information is unavailable";
        } else if (error.code === error.TIMEOUT) {
          errorMessage = "Location request timed out";
        }
        alert(errorMessage);
        setIsDetectingDestination(false);
      },
    );
  };
  const styles = `
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&display=swap');
    
    .font-sora {
      font-family: 'Sora', sans-serif;
    }

    @keyframes slideUpFade {
      from {
        opacity: 0;
        transform: translateY(30px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    @keyframes slideUpFadeDelay1 {
      0% {
        opacity: 0;
        transform: translateY(30px);
      }
      100% {
        opacity: 1;
        transform: translateY(0);
      }
    }

    @keyframes slideUpFadeDelay2 {
      0% {
        opacity: 0;
        transform: translateY(40px);
      }
      100% {
        opacity: 1;
        transform: translateY(0);
      }
    }

    @keyframes slideUpFadeDelay3 {
      0% {
        opacity: 0;
        transform: translateY(50px);
      }
      100% {
        opacity: 1;
        transform: translateY(0);
      }
    }

    @keyframes slideUpFadeDelay4 {
      0% {
        opacity: 0;
        transform: translateY(60px);
      }
      100% {
        opacity: 1;
        transform: translateY(0);
      }
    }

    @keyframes scaleInFade {
      from {
        opacity: 0;
        transform: scale(0.95) translateY(20px);
      }
      to {
        opacity: 1;
        transform: scale(1) translateY(0);
      }
    }

    .animate-slide-up-1 {
      animation: slideUpFadeDelay1 0.8s ease-out;
    }

    .animate-slide-up-2 {
      animation: slideUpFadeDelay2 0.8s ease-out 0.15s both;
    }

    .animate-slide-up-3 {
      animation: slideUpFadeDelay3 0.8s ease-out 0.3s both;
    }

    .animate-slide-up-4 {
      animation: slideUpFadeDelay4 0.8s ease-out 0.45s both;
    }

    .animate-scale-in {
      animation: scaleInFade 0.9s ease-out 0.6s both;
    }

    .hero-title {
      line-height: 1.15;
    }
  `;

  return (
    <div
      className={`min-h-screen ${darkMode ? "bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-gray-100" : "bg-gradient-to-br from-slate-50 via-blue-50 to-emerald-50 text-gray-900"} font-sora transition-colors duration-300`}
    >
      <style>{styles}</style>

      {/* Hero Section */}
      <header
        id="home"
        className={`relative px-4 md:px-12 py-12 md:py-20 ${darkMode ? "bg-gradient-to-br from-gray-800 via-gray-700 to-gray-800" : "bg-gradient-to-br from-emerald-50 via-blue-50 to-purple-50"} flex flex-col md:flex-row items-center gap-8 transition-colors duration-300`}
      >
        <div className="md:w-1/2 space-y-6">
          <div
            className={`inline-flex items-center ${darkMode ? "bg-gradient-to-r from-emerald-900 to-blue-900 text-emerald-300" : "bg-gradient-to-r from-emerald-100 to-blue-100 text-emerald-700"} px-4 py-2 rounded-full text-xs font-bold shadow-sm transition-colors duration-300`}
          >
            <Zap size={14} className="mr-2 fill-current" /> 100% ELECTRIC FLEET
            IN JAIPUR
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold leading-tight">
            <span className={darkMode ? "text-gray-100" : "text-black"}>
              Book Electric
            </span>{" "}
            <br />{" "}
            <span className="bg-gradient-to-r from-emerald-500 to-blue-600 bg-clip-text text-transparent">
              Rides in Jaipur <br />
              Instantly
            </span>
          </h1>
          <p
            className={`${darkMode ? "text-gray-300" : "text-gray-600"} max-w-md text-base md:text-lg leading-relaxed transition-colors duration-300`}
          >
            Experience the quiet luxury of premium electric cars. Sustainable,
            zero-emission transport for the modern traveler in the Pink City.
          </p>
          <div className="flex flex-wrap gap-4 md:gap-6 text-sm font-semibold">
            <span
              className={`flex items-center ${darkMode ? "bg-gray-700 text-gray-200" : "bg-white text-gray-700"} px-4 py-2 rounded-lg shadow-sm transition-colors duration-300`}
            >
              <Leaf size={18} className="text-emerald-500 mr-2" /> Safe & Secure
            </span>
            <span
              className={`flex items-center ${darkMode ? "bg-gray-700 text-gray-200" : "bg-white text-gray-700"} px-4 py-2 rounded-lg shadow-sm transition-colors duration-300`}
            >
              <Leaf size={18} className="text-blue-500 mr-2" /> Eco-Friendly
            </span>
            <span
              className={`flex items-center ${darkMode ? "bg-gray-700 text-gray-200" : "bg-white text-gray-700"} px-4 py-2 rounded-lg shadow-sm transition-colors duration-300`}
            >
              <Wallet size={18} className="text-purple-500 mr-2" /> Affordable
              Rates
            </span>
          </div>
        </div>

        {/* Booking Card */}
        <div
          id="booking"
          className="w-full md:w-1/2 mt-4 md:mt-0 flex justify-center px-2 sm:px-4 md:px-0"
        >
          <div
            className={`${darkMode ? "bg-gradient-to-br from-slate-900/95 via-gray-900/95 to-emerald-950/40 border-emerald-500/20 shadow-[0_22px_48px_rgba(0,0,0,0.55)] ring-1 ring-emerald-400/10" : "bg-white/95 border-emerald-100 shadow-[0_18px_40px_rgba(16,185,129,0.18)]"} backdrop-blur p-4 sm:p-5 md:p-8 rounded-2xl md:rounded-3xl w-full max-w-[24rem] sm:max-w-lg border transition-colors duration-300`}
          >
            <div className="mb-4">
              <span
                className={`inline-flex rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-[0.14em] ${darkMode ? "bg-emerald-500/15 text-emerald-300 border border-emerald-400/20" : "bg-emerald-100 text-emerald-700 border border-emerald-200"}`}
              >
                Smart Booking
              </span>
              <h3
                className={`mt-2 text-base md:text-lg font-extrabold ${darkMode ? "bg-gradient-to-r from-emerald-300 to-cyan-300 bg-clip-text text-transparent" : "text-slate-900"}`}
              >
                Plan Your Ride
              </h3>
              <p
                className={`text-xs md:text-sm mt-1 ${darkMode ? "text-gray-400" : "text-slate-500"}`}
              >
                Choose route, date, and time for a smooth booking.
              </p>
            </div>
            {/* Ride Type Tabs */}
            <div
              className={`flex ${darkMode ? "bg-slate-800/90 border border-emerald-500/20" : "bg-gray-100"} rounded-full p-1 mb-4 md:mb-6 transition-colors duration-300`}
            >
              {["Local Ride", "Intercity Ride", "Airport"].map((type) => (
                <button
                  key={type}
                  onClick={() => setRideType(type)}
                  className={`flex-1 py-2 rounded-full text-xs md:text-sm font-bold transition ${
                    rideType === type
                      ? darkMode
                        ? "bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 shadow-[0_8px_20px_rgba(16,185,129,0.45)]"
                        : "bg-gradient-to-r from-emerald-500 to-blue-600 text-white shadow-md"
                      : darkMode
                        ? "text-gray-300 hover:bg-slate-700/90"
                        : "text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>

            <div className="space-y-2.5 md:space-y-3">
              {/* Pickup Location */}
              <div
                className={`${darkMode ? "bg-gradient-to-r from-slate-800/95 to-slate-700/95 border-emerald-500/25" : "bg-gradient-to-r from-emerald-50 to-blue-50 border-emerald-100"} p-3 pr-11 rounded-xl border transition-colors duration-300 relative`}
              >
                <LocationPickerComponent
                  value={pickupLocation}
                  onChange={setPickupLocation}
                  placeholder="Pickup location"
                  searchOptions={locationSearchOptions}
                />
                <button
                  onClick={detectCurrentLocation}
                  disabled={isDetectingLocation}
                  className="absolute top-1/2 -translate-y-1/2 right-2 p-2 rounded-lg hover:bg-white/20 transition disabled:opacity-50 disabled:cursor-not-allowed z-10"
                  title="Detect current location"
                >
                  {isDetectingLocation ? (
                    <Loader
                      size={16}
                      className={`${darkMode ? "text-emerald-300" : "text-emerald-600"} animate-spin`}
                    />
                  ) : (
                    <Locate
                      size={16}
                      className={`${darkMode ? "text-emerald-300" : "text-emerald-600"} hover:scale-110 transition`}
                    />
                  )}
                </button>
              </div>

              {/* Destination */}
              <div
                className={`${darkMode ? "bg-gradient-to-r from-slate-800/95 to-slate-700/95 border-cyan-500/25" : "bg-gradient-to-r from-blue-50 to-purple-50 border-blue-100"} p-3 pr-11 rounded-xl border transition-colors duration-300 relative`}
              >
                <LocationPickerComponent
                  value={destination}
                  onChange={setDestination}
                  placeholder="Destination"
                  searchOptions={locationSearchOptions}
                />
                <button
                  onClick={detectDestinationLocation}
                  disabled={isDetectingDestination}
                  className="absolute top-1/2 -translate-y-1/2 right-2 p-2 rounded-lg hover:bg-white/20 transition disabled:opacity-50 disabled:cursor-not-allowed z-10"
                  title="Detect destination location"
                >
                  {isDetectingDestination ? (
                    <Loader
                      size={16}
                      className={`${darkMode ? "text-cyan-300" : "text-blue-600"} animate-spin`}
                    />
                  ) : (
                    <Locate
                      size={16}
                      className={`${darkMode ? "text-cyan-300" : "text-blue-600"} hover:scale-110 transition`}
                    />
                  )}
                </button>
              </div>

              {/* Distance & Fare Display */}
              {(isCalculatingDistance || distance) && (
                <div
                  className={`${
                    darkMode
                      ? "bg-gradient-to-r from-slate-800/80 to-slate-700/80 border-blue-500/25"
                      : "bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-100"
                  } p-3 md:p-4 rounded-xl border transition-all duration-300`}
                >
                  {isCalculatingDistance ? (
                    <div className="flex items-center justify-center gap-2">
                      <Loader
                        size={16}
                        className={`${
                          darkMode ? "text-blue-300" : "text-blue-600"
                        } animate-spin`}
                      />
                      <span
                        className={`text-sm font-medium ${
                          darkMode ? "text-gray-300" : "text-slate-600"
                        }`}
                      >
                        Calculating distance...
                      </span>
                    </div>
                  ) : distance && estimatedFare ? (
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      <div>
                        <p
                          className={`text-xs uppercase tracking-wider font-bold ${
                            darkMode ? "text-blue-300" : "text-blue-600"
                          }`}
                        >
                          Distance
                        </p>
                        <p
                          className={`text-lg md:text-xl font-extrabold ${
                            darkMode
                              ? "text-emerald-300"
                              : "text-emerald-600"
                          }`}
                        >
                          {formatDistance(distance)}
                        </p>
                      </div>
                      <div>
                        <p
                          className={`text-xs uppercase tracking-wider font-bold ${
                            darkMode ? "text-blue-300" : "text-blue-600"
                          }`}
                        >
                          Duration
                        </p>
                        <p
                          className={`text-lg md:text-xl font-extrabold ${
                            darkMode ? "text-cyan-300" : "text-cyan-600"
                          }`}
                        >
                          {formatDuration(duration)}
                        </p>
                      </div>
                      <div>
                        <p
                          className={`text-xs uppercase tracking-wider font-bold ${
                            darkMode ? "text-blue-300" : "text-blue-600"
                          }`}
                        >
                          Est. Fare
                        </p>
                        <p
                          className={`text-lg md:text-xl font-extrabold ${
                            darkMode
                              ? "text-yellow-300"
                              : "text-yellow-600"
                          }`}
                        >
                          ₹{estimatedFare.totalFare}
                        </p>
                      </div>
                    </div>
                  ) : null}
                </div>
              )}

              {distanceError && (
                <div
                  className={`${
                    darkMode
                      ? "bg-red-900/30 border-red-500/30"
                      : "bg-red-50 border-red-200"
                  } p-3 rounded-xl border flex gap-2`}
                >
                  <p
                    className={`text-sm ${
                      darkMode ? "text-red-300" : "text-red-600"
                    }`}
                  >
                    {distanceError}
                  </p>
                </div>
              )}

              {/* Date and Time */}
              <div className="flex flex-col md:flex-row gap-3">
                <div
                  className={`${darkMode ? "bg-slate-800/95 border-emerald-500/20" : "bg-purple-50 border-purple-100"} p-3 rounded-xl flex items-center flex-1 border transition-colors duration-300 cursor-pointer hover:shadow-md`}
                >
                  <Calendar
                    size={16}
                    className="text-purple-600 mr-2 flex-shrink-0"
                  />
                  <input
                    type="date"
                    value={bookingDate}
                    onChange={(e) => setBookingDate(e.target.value)}
                    className={`${darkMode ? "bg-transparent text-gray-100 [color-scheme:dark]" : "bg-transparent"} outline-none w-full text-sm font-medium transition-colors duration-300`}
                  />
                </div>
                <div
                  className={`${darkMode ? "bg-slate-800/95 border-cyan-500/20" : "bg-purple-50 border-purple-100"} p-3 rounded-xl flex items-center flex-1 border transition-colors duration-300 cursor-pointer hover:shadow-md`}
                >
                  <Clock
                    size={16}
                    className="text-purple-600 mr-2 flex-shrink-0"
                  />
                  <input
                    type="time"
                    value={bookingTime}
                    onChange={(e) => setBookingTime(e.target.value)}
                    className={`${darkMode ? "bg-transparent text-gray-100 [color-scheme:dark]" : "bg-transparent"} outline-none w-full text-sm font-medium transition-colors duration-300`}
                  />
                </div>
              </div>

              {/* Search Button */}
              <button
                onClick={handleSearchRides}
                disabled={isSearching || isCalculatingDistance || !distance}
                className={`w-full ${darkMode ? "bg-gradient-to-r from-emerald-400 to-cyan-400 text-slate-950 shadow-[0_12px_24px_rgba(16,185,129,0.35)] hover:shadow-[0_16px_30px_rgba(6,182,212,0.35)]" : "bg-gradient-to-r from-emerald-500 to-blue-600 text-white shadow-lg hover:shadow-xl"} py-3 md:py-4 rounded-xl font-bold text-sm sm:text-base md:text-lg mt-3 md:mt-4 hover:scale-105 transition transform disabled:opacity-70 disabled:cursor-not-allowed`}
                title={!distance ? "Please enter both locations to calculate distance" : ""}
              >
                {isSearching ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader size={18} className="animate-spin" /> Searching...
                  </span>
                ) : isCalculatingDistance ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader size={18} className="animate-spin" /> Calculating...
                  </span>
                ) : (
                  "Search Rides Now"
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Categories */}
      <div
        className={`px-4 md:px-12 -mt-6 md:-mt-8 relative z-10 grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6`}
      >
        {[
          {
            icon: <Plane className="rotate-45 text-emerald-600" size={24} />,
            title: "Airport Ride",
            sub: "To/From Any Airport",
            color: darkMode
              ? "from-gray-700 to-gray-600"
              : "from-emerald-100 to-emerald-50",
            path: "/airport",
          },
          {
            icon: <img src="/temple.png" alt="temple" className="w-7 h-7" />,
            title: "Temple Ride",
            sub: "Guided Temple Tours",
            color: darkMode
              ? "from-gray-700 to-gray-600"
              : "from-orange-100 to-orange-50",
            path: "/temple-ride",
          },
          {
            icon: <MapPin className="text-purple-600" size={24} />,
            title: "Local Ride",
            sub: "Within City Limits",
            color: darkMode
              ? "from-gray-700 to-gray-600"
              : "from-purple-100 to-purple-50",
            path: "/local-ride",
          },
          {
            icon: <Navigation className="text-pink-600" size={24} />,
            title: "Intercity Ride",
            sub: "Between Cities",
            color: darkMode
              ? "from-gray-700 to-gray-600"
              : "from-pink-100 to-pink-50",
            path: "/intercity-ride",
          },
        ].map((item, i) => (
          <button
            key={i}
            type="button"
            onClick={() => navigate(item.path)}
            className={`bg-gradient-to-br ${item.color} p-4 md:p-6 rounded-2xl shadow-md ${darkMode ? "border-gray-600" : "border-gray-100"} border flex flex-col items-center text-center hover:shadow-lg hover:scale-105 transition transform cursor-pointer duration-300 w-full`}
          >
            <div
              className={`${darkMode ? "bg-gray-600" : "bg-white"} p-3 rounded-full mb-3 shadow-md transition-colors duration-300`}
            >
              {item.icon}
            </div>
            <h3
              className={`font-bold text-xs md:text-sm ${darkMode ? "text-gray-100" : ""}`}
            >
              {item.title}
            </h3>
            <p
              className={`${darkMode ? "text-gray-400" : "text-gray-500"} text-[10px] md:text-xs mt-1 transition-colors duration-300`}
            >
              {item.sub}
            </p>
          </button>
        ))}
      </div>

      {/* Touring Packages */}
      <section
        id="tours"
        className={`px-4 md:px-12 py-16 md:py-20 ${darkMode ? "bg-gray-900" : "bg-white"} transition-colors duration-300`}
      >
        <div className="flex flex-col md:flex-row md:justify-between md:items-end mb-10 gap-4">
          <div>
            <h2 className="text-3xl md:text-4xl font-extrabold text-emerald-600">
              Temple Tour Packages
            </h2>
            <p
              className={`${darkMode ? "text-gray-400" : "text-gray-500"} mt-2 text-sm md:text-base transition-colors duration-300`}
            >
              Discover the heritage of Jaipur with our curated electric tours.
            </p>
          </div>
          <a
            href="#"
            className="flex items-center text-sm font-bold text-emerald-600 hover:text-blue-600 transition gap-2"
          >
            View all packages <ChevronRight size={18} />
          </a>
        </div>

        {loadingTours ? (
          <div className="flex items-center justify-center min-h-64">
            <Loader size={40} className="animate-spin text-emerald-600" />
          </div>
        ) : toursError ? (
          <div
            className={`text-center py-12 ${darkMode ? "text-gray-400" : "text-gray-600"}`}
          >
            <p>{toursError}</p>
          </div>
        ) : templateTours.length === 0 ? (
          <div
            className={`text-center py-12 ${darkMode ? "text-gray-400" : "text-gray-600"}`}
          >
            <p>No temple tour packages available</p>
          </div>
        ) : (
          <>
            <div className="md:hidden relative pb-2">
              <div className="overflow-hidden">
                <div
                  className="flex transition-transform duration-500 ease-out"
                  style={{ transform: `translateX(-${templeMobileIndex * 100}%)` }}
                  onTouchStart={handleTempleTouchStart}
                  onTouchEnd={handleTempleTouchEnd}
                >
                  {templateTours.map((tour, i) =>
                    renderTempleTourCard(
                      tour,
                      `${tour._id || tour.id || tour.title}-${i}`,
                      "min-w-full",
                    ),
                  )}
                </div>
              </div>

              {templateTours.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={showPrevTempleMobileCard}
                    className={`absolute left-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full border flex items-center justify-center shadow-md transition ${
                      darkMode
                        ? "bg-gray-800/90 border-gray-600 text-gray-100 hover:bg-gray-700"
                        : "bg-white/90 border-gray-300 text-gray-800 hover:bg-gray-100"
                    }`}
                    aria-label="Previous temple package"
                  >
                    <ChevronRight size={18} className="rotate-180" />
                  </button>
                  <button
                    type="button"
                    onClick={showNextTempleMobileCard}
                    className={`absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full border flex items-center justify-center shadow-md transition ${
                      darkMode
                        ? "bg-gray-800/90 border-gray-600 text-gray-100 hover:bg-gray-700"
                        : "bg-white/90 border-gray-300 text-gray-800 hover:bg-gray-100"
                    }`}
                    aria-label="Next temple package"
                  >
                    <ChevronRight size={18} />
                  </button>
                </>
              )}
            </div>

            <div
              ref={templeToursSliderRef}
              className="hidden md:flex gap-5 overflow-x-hidden pb-2"
            >
              {desktopTempleTours.map((tour, i) =>
                renderTempleTourCard(
                  tour,
                  `${tour._id || tour.id || tour.title}-desktop-${i}`,
                  "w-[320px] min-w-[320px] max-w-[320px]",
                ),
              )}
            </div>
          </>
        )}
      </section>

      {/* Travel Tour Packages */}
      <section
        className={`px-4 md:px-12 py-16 md:py-20 ${darkMode ? "bg-gray-800" : "bg-gray-50"} transition-colors duration-300`}
      >
        <div className="flex flex-col md:flex-row md:justify-between md:items-end mb-10 gap-4">
          <div>
            <h2 className="text-3xl md:text-4xl font-extrabold text-emerald-600">
              Travel Tour Packages
            </h2>
            <p
              className={`${darkMode ? "text-gray-400" : "text-gray-500"} mt-2 text-sm md:text-base transition-colors duration-300`}
            >
              Explore exciting destinations with our premium electric tour
              packages.
            </p>
          </div>
          <a
            href="#"
            className="flex items-center text-sm font-bold text-blue-600 hover:text-purple-600 transition gap-2"
          >
            View all packages <ChevronRight size={18} />
          </a>
        </div>

        {loadingTravelTours ? (
          <div className="flex items-center justify-center min-h-64">
            <Loader size={40} className="animate-spin text-blue-600" />
          </div>
        ) : travelToursError ? (
          <div
            className={`text-center py-12 ${darkMode ? "text-gray-400" : "text-gray-600"}`}
          >
            <p>{travelToursError}</p>
          </div>
        ) : travelTours.length === 0 ? (
          <div
            className={`text-center py-12 ${darkMode ? "text-gray-400" : "text-gray-600"}`}
          >
            <p>No travel tour packages available</p>
          </div>
        ) : (
          <>
            <div className="md:hidden relative pb-2">
              <div className="overflow-hidden">
                <div
                  className="flex transition-transform duration-500 ease-out"
                  style={{ transform: `translateX(-${travelMobileIndex * 100}%)` }}
                  onTouchStart={handleTravelTouchStart}
                  onTouchEnd={handleTravelTouchEnd}
                >
                  {travelTours.map((tour, i) =>
                    renderTravelTourCard(
                      tour,
                      `${tour._id || tour.id || tour.title}-travel-${i}`,
                      "min-w-full",
                    ),
                  )}
                </div>
              </div>

              {travelTours.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={showPrevTravelMobileCard}
                    className={`absolute left-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full border flex items-center justify-center shadow-md transition ${
                      darkMode
                        ? "bg-gray-800/90 border-gray-600 text-gray-100 hover:bg-gray-700"
                        : "bg-white/90 border-gray-300 text-gray-800 hover:bg-gray-100"
                    }`}
                    aria-label="Previous travel package"
                  >
                    <ChevronRight size={18} className="rotate-180" />
                  </button>
                  <button
                    type="button"
                    onClick={showNextTravelMobileCard}
                    className={`absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full border flex items-center justify-center shadow-md transition ${
                      darkMode
                        ? "bg-gray-800/90 border-gray-600 text-gray-100 hover:bg-gray-700"
                        : "bg-white/90 border-gray-300 text-gray-800 hover:bg-gray-100"
                    }`}
                    aria-label="Next travel package"
                  >
                    <ChevronRight size={18} />
                  </button>
                </>
              )}
            </div>

            <div
              ref={travelToursSliderRef}
              className="hidden md:flex gap-5 overflow-x-hidden pb-2"
            >
              {desktopTravelTours.map((tour, i) =>
                renderTravelTourCard(
                  tour,
                  `${tour._id || tour.id || tour.title}-travel-desktop-${i}`,
                  "w-[320px] min-w-[320px] max-w-[320px]",
                ),
              )}
            </div>
          </>
        )}
      </section>

      {/* Subscription Pricing */}
      <section
        id="pricing"
        className={`px-4 md:px-12 py-16 md:py-20 ${darkMode ? "bg-gradient-to-br from-gray-800 to-gray-900 text-white" : "bg-gradient-to-br from-emerald-50 via-blue-50 to-slate-100 text-slate-900"} transition-colors duration-300`}
      >
        <div className="text-center mb-12 md:mb-16">
       
          <h2 className="mt-5 text-3xl md:text-4xl font-extrabold tracking-tight">
            Choose Your{" "}
            <span className="text-emerald-600">
              Kinetic Package
            </span>
          </h2>
          <p
            className={`mx-auto mt-4 max-w-2xl text-sm md:text-base ${darkMode ? "text-slate-300" : "text-slate-600"} transition-colors duration-300`}
          >
            Flexible ride subscriptions for daily commute, premium travel, and
            business teams.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 md:gap-8">
          {pricingPlans.map((plan) => (
            <div
              key={plan.id}
              className={`relative overflow-hidden rounded-3xl border p-6 md:p-8 transition-all duration-300 hover:-translate-y-1 ${
                darkMode
                  ? `hover:shadow-[0_20px_45px_rgba(16,185,129,0.2)] ${
                      plan.featured
                        ? "border-emerald-400/60 bg-gray-800 shadow-[0_0_35px_rgba(52,211,153,0.16)]"
                        : "border-gray-700 bg-gray-800"
                    }`
                  : `${
                      plan.featured
                        ? "border-emerald-300 bg-gradient-to-br from-emerald-50 to-cyan-50 shadow-[0_14px_36px_rgba(16,185,129,0.22)]"
                        : "border-slate-200 bg-white shadow-[0_10px_30px_rgba(15,23,42,0.08)]"
                    }`
              }`}
            >
              {plan.featured && (
                <span
                  className={`absolute right-5 top-5 rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400 px-3 py-1 text-[10px] font-black uppercase tracking-[0.12em] text-slate-900 shadow-md ${darkMode ? "" : "ring-1 ring-emerald-200"}`}
                >
                  Best Value
                </span>
              )}

              <h3
                className={`text-xl font-bold ${darkMode ? "text-white" : "text-slate-900"} transition-colors duration-300`}
              >
                {plan.name}
              </h3>
              <p
                className={`mt-4 text-4xl font-extrabold ${plan.featured ? (darkMode ? "text-emerald-300" : "text-emerald-700") : darkMode ? "text-white" : "text-slate-900"} transition-colors duration-300`}
              >
                {plan.price}
                {plan.period && (
                  <span
                    className={`ml-1 text-sm font-medium ${darkMode ? "text-slate-400" : "text-slate-500"}`}
                  >
                    {plan.period}
                  </span>
                )}
              </p>

              <ul
                className={`mt-8 space-y-3 text-sm ${darkMode ? "text-slate-200" : "text-slate-700"} transition-colors duration-300`}
              >
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-3">
                    <span
                      className={`mt-0.5 rounded-full p-1 ${plan.featured ? (darkMode ? "bg-emerald-400/25 text-emerald-200" : "bg-emerald-100 text-emerald-700") : darkMode ? "bg-white/10 text-slate-200" : "bg-slate-100 text-slate-700"} transition-colors duration-300`}
                    >
                      <Check size={12} />
                    </span>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                className={`mt-8 w-full rounded-xl py-3 text-sm font-bold transition ${
                  plan.featured
                    ? "bg-gradient-to-r from-emerald-400 to-cyan-400 text-slate-900 hover:brightness-110"
                    : darkMode
                      ? "border border-white/25 bg-white/5 text-white hover:bg-white/10"
                      : "border border-slate-300 bg-white text-slate-900 hover:bg-slate-100"
                }`}
              >
                {plan.cta}
              </button>
            </div>
          ))}
        </div>
      </section>

      {isTourDetailsModalOpen && selectedTourDetails && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={handleCloseTourDetailsModal}
        >
          <div
            className={`${darkMode ? "bg-gray-900 border-gray-700" : "bg-white border-gray-200"} w-full max-w-2xl rounded-2xl border shadow-2xl overflow-hidden`}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="relative h-56 md:h-64">
              <img
                src={
                  selectedTourDetails.coverImage ||
                  "https://images.unsplash.com/photo-1600100397608-f010e423b971?auto=format&fit=crop&q=80&w=1000"
                }
                alt={selectedTourDetails.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
              <button
                type="button"
                onClick={handleCloseTourDetailsModal}
                className="absolute right-3 top-3 w-9 h-9 rounded-full bg-black/55 text-white flex items-center justify-center"
                aria-label="Close details"
              >
                <X size={18} />
              </button>
              <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-4">
                <h3 className="text-xl md:text-2xl font-extrabold text-white line-clamp-2">
                  {selectedTourDetails.title}
                </h3>
                <span className="shrink-0 px-3 py-1 rounded-full bg-gradient-to-r from-blue-500 to-emerald-600 text-white text-sm font-bold">
                  ₹{selectedTourDetails.basePrice || selectedTourDetails.pricing?.sedan || 0}
                </span>
              </div>
            </div>

            <div className="p-5 md:p-6">
              <div className={`flex flex-wrap gap-2 text-xs font-bold mb-4 ${darkMode ? "text-gray-300" : "text-gray-600"}`}>
                <span className={`${darkMode ? "bg-gray-800" : "bg-gray-100"} px-3 py-1 rounded-full`}>
                  <Clock size={12} className="inline mr-1" />
                  {typeof selectedTourDetails.duration === "object" && (selectedTourDetails.duration?.days !== undefined || selectedTourDetails.duration?.hours !== undefined)
                    ? `${selectedTourDetails.duration.days || 1}d ${selectedTourDetails.duration.hours || 0}h`
                    : typeof selectedTourDetails.duration === "string" ? selectedTourDetails.duration : "1 Day"}
                </span>
                <span className={`${darkMode ? "bg-gray-800" : "bg-gray-100"} px-3 py-1 rounded-full`}>
                  <UserCheck size={12} className="inline mr-1" />
                  {selectedTourDetails.type === "travel_tour" ? "Group Tour" : "4 Seater"}
                </span>
              </div>

              <p className={`${darkMode ? "text-gray-300" : "text-gray-700"} text-sm md:text-base leading-relaxed`}>
                {selectedTourDetails.description ||
                  selectedTourDetails.shortDescription ||
                  "Explore this package with comfortable electric rides and premium service."}
              </p>

              <div className="mt-6 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={handleCloseTourDetailsModal}
                  className={`py-2.5 rounded-lg border font-bold text-sm transition ${
                    darkMode
                      ? "border-gray-600 text-gray-100 hover:bg-gray-800"
                      : "border-gray-300 text-gray-800 hover:bg-gray-100"
                  }`}
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={handleBookFromDetails}
                  className="py-2.5 rounded-lg bg-gradient-to-r from-blue-500 to-emerald-600 text-white font-bold text-sm hover:shadow-lg transition"
                >
                  Book Now
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tour Booking Modal */}
      <TourBookingModal
        isOpen={isTourModalOpen}
        onClose={handleCloseTourModal}
        tourName={selectedTour.name}
        packagePrice={selectedTour.price}
        packageId={selectedTour.id}
      />

      {/* The Goelectriq Standard */}
      <section
        id="services"
        className={`py-16 md:py-20 ${darkMode ? "bg-gradient-to-br from-gray-800 to-gray-900" : "bg-gradient-to-br from-blue-50 to-emerald-50"} transition-colors duration-300`}
      >
        <div className="px-4 md:px-12">
          <h2 className="text-3xl md:text-4xl font-extrabold text-center mb-12 md:mb-16 bg-gradient-to-r from-emerald-600 to-blue-600 bg-clip-text text-transparent">
            The Goelectriq Standard
          </h2>
          <div className="grid md:grid-cols-4 gap-6 md:gap-8">
            {[
              {
                icon: <Zap className="text-emerald-600" size={32} />,
                bg: darkMode
                  ? "from-gray-700 to-gray-600"
                  : "from-emerald-100 to-emerald-50",
                border: darkMode ? "border-gray-600" : "border-emerald-200",
                title: "Electric Fleet",
                desc: "Premium EVs ensuring a silent and vibration-free commute.",
              },
              {
                icon: <Leaf className="text-blue-600" size={32} />,
                bg: darkMode
                  ? "from-gray-700 to-gray-600"
                  : "from-blue-100 to-blue-50",
                border: darkMode ? "border-gray-600" : "border-blue-200",
                title: "Zero Emissions",
                desc: "Help reduce Jaipur's carbon footprint with every ride.",
              },
              {
                icon: <Wallet className="text-purple-600" size={32} />,
                bg: darkMode
                  ? "from-gray-700 to-gray-600"
                  : "from-purple-100 to-purple-50",
                border: darkMode ? "border-gray-600" : "border-purple-200",
                title: "Affordable",
                desc: "Fixed, transparent pricing with no hidden surcharges.",
              },
              {
                icon: <UserCheck className="text-pink-600" size={32} />,
                bg: darkMode
                  ? "from-gray-700 to-gray-600"
                  : "from-pink-100 to-pink-50",
                border: darkMode ? "border-gray-600" : "border-pink-200",
                title: "Expert Drivers",
                desc: "Background-verified professional chauffeurs for your safety.",
              },
            ].map((item, i) => (
              <div
                key={i}
                className={`flex flex-col items-center p-6 rounded-2xl bg-gradient-to-br ${item.bg} border ${item.border} hover:shadow-lg hover:scale-105 transition transform duration-300`}
              >
                <div
                  className={`${darkMode ? "bg-gray-600" : "bg-white"} p-4 rounded-2xl mb-4 shadow-md transition-colors duration-300`}
                >
                  {item.icon}
                </div>
                <h4
                  className={`font-bold text-base md:text-lg mb-2 ${darkMode ? "text-gray-100" : ""} transition-colors duration-300`}
                >
                  {item.title}
                </h4>
                <p
                  className={`text-xs md:text-sm ${darkMode ? "text-gray-300" : "text-gray-600"} text-center leading-relaxed transition-colors duration-300`}
                >
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        className={`py-16 md:py-20 px-4 md:px-12 ${darkMode ? "bg-gradient-to-b from-gray-900 via-gray-900 to-gray-800" : "bg-gradient-to-b from-white via-slate-50 to-white"} transition-colors duration-300`}
      >
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-10 md:mb-14">
            <h2 className="mt-4 text-3xl md:text-4xl font-extrabold text-emerald-600">
              How It Works
            </h2>
            <p
              className={`${darkMode ? "text-gray-400" : "text-gray-600"} mt-3 text-sm md:text-base transition-colors duration-300`}
            >
              Book your sustainable ride in under 2 minutes with these 3 steps.
            </p>
          </div>

          <div className="relative">
            <div
              className={`hidden md:block absolute left-0 right-0 top-[92px] h-[2px] ${darkMode ? "bg-gradient-to-r from-emerald-400/20 via-cyan-400/40 to-blue-400/20" : "bg-gradient-to-r from-emerald-200 via-blue-300 to-cyan-200"}`}
            ></div>

            <div className="grid md:grid-cols-3 gap-5 md:gap-8">
              {howItWorksSteps.map((item, index) => {
                const Icon = item.icon;
                const accentClass =
                  index === 0
                    ? darkMode
                      ? "from-emerald-400 to-emerald-300 text-slate-900"
                      : "from-emerald-500 to-emerald-400 text-white"
                    : index === 1
                      ? darkMode
                        ? "from-cyan-400 to-blue-300 text-slate-900"
                        : "from-blue-500 to-cyan-500 text-white"
                      : darkMode
                        ? "from-blue-400 to-emerald-300 text-slate-900"
                        : "from-emerald-500 to-blue-600 text-white";

                return (
                  <div key={item.step} className="relative">
                    <article
                      className={`relative h-full rounded-2xl md:rounded-3xl border p-5 md:p-7 text-left transition-all duration-300 hover:-translate-y-1 ${darkMode ? "bg-gray-800/90 border-gray-700 hover:shadow-[0_20px_45px_rgba(0,0,0,0.45)]" : "bg-white border-slate-200 hover:shadow-[0_20px_45px_rgba(15,23,42,0.12)]"}`}
                    >
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-[10px] font-black tracking-[0.14em] ${darkMode ? "bg-white/10 text-slate-300" : "bg-slate-100 text-slate-600"}`}
                      >
                        STEP {item.step}
                      </span>

                      <div
                        className={`mt-4 mb-4 w-14 h-14 rounded-2xl bg-gradient-to-br ${accentClass} flex items-center justify-center shadow-lg`}
                      >
                        <Icon size={24} />
                      </div>

                      <h4
                        className={`text-lg md:text-xl font-bold ${darkMode ? "text-white" : "text-slate-900"}`}
                      >
                        {item.title}
                      </h4>
                      <p
                        className={`mt-2 text-sm leading-relaxed ${darkMode ? "text-slate-300" : "text-slate-600"}`}
                      >
                        {item.description}
                      </p>
                    </article>

                    {index < howItWorksSteps.length - 1 && (
                      <div
                        className={`md:hidden mx-auto mt-3 h-6 w-[2px] ${darkMode ? "bg-gradient-to-b from-emerald-300/50 to-blue-300/20" : "bg-gradient-to-b from-emerald-300 to-blue-200"}`}
                      ></div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Traveler Reviews */}
      <section
        id="reviews"
        className={`py-16 md:py-20 px-4 md:px-12 ${darkMode ? "bg-gradient-to-br from-gray-800 to-gray-900" : "bg-gradient-to-br from-emerald-50 via-blue-50 to-purple-50"} transition-colors duration-300`}
      >
        <h2 className="text-3xl md:text-4xl font-extrabold text-center mb-12 md:mb-16 text-emerald-600">
          Traveler Reviews
        </h2>

        {loadingReviews ? (
          <div className="flex items-center justify-center min-h-64">
            <Loader size={40} className="animate-spin text-emerald-600" />
          </div>
        ) : reviewsError ? (
          <div
            className={`text-center py-12 ${darkMode ? "text-gray-400" : "text-gray-600"}`}
          >
            <p>{reviewsError}</p>
          </div>
        ) : reviews.length === 0 ? (
          <div
            className={`text-center py-12 ${darkMode ? "text-gray-400" : "text-gray-600"}`}
          >
            <p>No reviews available yet</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-6 md:gap-8">
            {reviews.map((review, i) => (
              <div
                key={i}
                className={`${darkMode ? "bg-gray-800 border-gray-700" : "bg-white border-gray-100"} p-6 md:p-8 rounded-2xl md:rounded-3xl shadow-md hover:shadow-xl hover:scale-105 transition transform border relative duration-300`}
              >
                <div className={`flex gap-1 mb-4`}>
                  {[...Array(review.rating || 5)].map((_, idx) => (
                    <Star
                      key={idx}
                      size={18}
                      fill="#fbbf24"
                      className="text-amber-400"
                    />
                  ))}
                </div>
                <p
                  className={`${darkMode ? "text-gray-300" : "text-gray-700"} text-sm md:text-base mb-6 leading-relaxed transition-colors duration-300`}
                >
                  "{review.feedback}"
                </p>
                <div className="flex items-center gap-3">
                  <ReviewAvatar profileImage={review.profileImage} name={review.name} darkMode={darkMode} />
                  <div>
                    <h5
                      className={`font-bold text-sm md:text-base ${darkMode ? "text-gray-100" : ""} transition-colors duration-300`}
                    >
                      {review.name}
                    </h5>
                    <p
                      className={`text-xs md:text-sm ${darkMode ? "text-gray-400" : "text-gray-500"} transition-colors duration-300`}
                    >
                      {new Date(review.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div
                  className={`absolute top-6 right-6 opacity-30 ${darkMode ? "text-gray-600" : "text-gray-100"} transition-colors duration-300`}
                >
                  <MessageSquare size={24} />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <Footer darkMode={darkMode} />
    </div>
  );
};
export default GoelectriqLanding;
