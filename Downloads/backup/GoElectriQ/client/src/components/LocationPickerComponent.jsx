import { useState, useEffect, useRef } from 'react';
import { Search, MapPin, Loader2, Globe } from 'lucide-react';
import { getLocationPredictions, getPlaceDetails } from '../services/googlePlacesService.js';

const DEFAULT_SEARCH_OPTIONS = Object.freeze({});

export default function LocationPickerComponent({
  value = '',
  onChange = () => {},
  onSelectLocation = () => {},
  placeholder = 'Search location...',
  showMap = false,
  searchOptions = DEFAULT_SEARCH_OPTIONS,
}) {
  const [suggestions, setSuggestions] = useState([]);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [mapUrl, setMapUrl] = useState('');
  const searchRef = useRef(null);
  const debounceTimerRef = useRef(null);

  // Debounced search
  useEffect(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    if (!value.trim()) {
      setSuggestions((prev) => (prev.length > 0 ? [] : prev));
      setShowSuggestions((prev) => (prev ? false : prev));
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    debounceTimerRef.current = setTimeout(async () => {
      try {
        const predictions = await getLocationPredictions(value, searchOptions);
        setSuggestions(predictions);
        setShowSuggestions(true);
      } catch (error) {
        console.error('Error fetching predictions:', error);
        setSuggestions([]);
      } finally {
        setIsLoading(false);
      }
    }, 300);

    return () => {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    };
  }, [value, searchOptions]);

  // Handle suggestion click
  const handleSelectSuggestion = async (suggestion) => {
    setSelectedLocation(suggestion);
    onChange(suggestion.description);
    setShowSuggestions(false);

    // Fetch place details to get coordinates
    try {
      const details = await getPlaceDetails(suggestion.placeId);
      if (details && showMap) {
        // Generate Google Maps Embed URL
        const embedUrl = `https://www.google.com/maps/embed/v1/place?key=${
          import.meta.env.VITE_GOOGLE_MAPS_API_KEY || 'placeholder'
        }&q=${encodeURIComponent(details.address)}`;
        setMapUrl(embedUrl);
      }
      onSelectLocation(details);
    } catch (error) {
      console.error('Error fetching place details:', error);
      onSelectLocation({
        address: suggestion.description,
        name: suggestion.mainText,
      });
    }
  };

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="w-full">
      {/* Search Input */}
      <div ref={searchRef} className="relative">
        <div className="relative flex items-center">
          <Search className="absolute left-4 w-5 h-5 text-[#64748b]" />
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="w-full pl-12 pr-4 py-3 border border-[#e5e7eb] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#67fc59] focus:border-transparent transition-colors text-base text-[#0f172a]"
          />
          {isLoading && (
            <Loader2 className="absolute right-4 w-5 h-5 text-[#67fc59] animate-spin" />
          )}
        </div>

        {/* Suggestions Dropdown */}
        {showSuggestions && suggestions.length > 0 && (
          <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-[#e5e7eb] rounded-lg shadow-lg z-50 max-h-60 overflow-y-auto">
            {suggestions.map((suggestion, index) => (
              <button
                key={`${suggestion.placeId}-${index}`}
                onClick={() => handleSelectSuggestion(suggestion)}
                className="w-full text-left px-4 py-3 hover:bg-[#f1f5f9] border-b border-[#e5e7eb] last:border-b-0 transition-colors"
              >
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[#67fc59] flex-shrink-0 mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-[#0f172a] truncate">
                      {suggestion.mainText || suggestion.description}
                    </div>
                    {suggestion.secondaryText && (
                      <div className="text-sm text-[#64748b] truncate">
                        {suggestion.secondaryText}
                      </div>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* No results message */}
        {showSuggestions && suggestions.length === 0 && value && !isLoading && (
          <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-[#e5e7eb] rounded-lg shadow-lg p-4 text-center z-50">
            <p className="text-[#64748b]">No locations found</p>
          </div>
        )}
      </div>

      {/* Map Preview */}
      {showMap && selectedLocation && mapUrl && (
        <div className="mt-4 rounded-lg overflow-hidden border border-[#e5e7eb] shadow-sm">
          <iframe
            title="location-preview-map"
            width="100%"
            height="300"
            style={{ border: 0 }}
            loading="lazy"
            allowFullScreen
            src={mapUrl}
          />
        </div>
      )}

      {/* Selected Location Display */}
      {selectedLocation && (
        <div className="mt-3 p-3 bg-[#f0fdf4] border border-[#bbf7d0] rounded-lg flex items-start gap-2">
          <Globe className="w-5 h-5 text-[#67fc59] flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-[#0f172a] text-sm">
              {selectedLocation.mainText}
            </p>
            {selectedLocation.secondaryText && (
              <p className="text-xs text-[#64748b]">
                {selectedLocation.secondaryText}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
