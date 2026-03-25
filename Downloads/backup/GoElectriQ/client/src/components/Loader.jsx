import { useEffect, useState } from 'react';
import '../styles/Loader.css';

export default function Loader() {
  const [showLoader, setShowLoader] = useState(false);

  useEffect(() => {
    // Check if loader has been shown in this session
    const loaderShown = sessionStorage.getItem('loaderShown');
    
    if (!loaderShown) {
      setShowLoader(true);
      sessionStorage.setItem('loaderShown', 'true');
      
      // Auto-hide loader after 6 seconds
      const timer = setTimeout(() => {
        setShowLoader(false);
      }, 6000);

      return () => clearTimeout(timer);
    }
  }, []);

  if (!showLoader) return null;

  return (
    <div className="loader-overlay">
      <div className="loader-container">
        <div className="loader-content">
          {/* Video with zoom effect */}
          <video 
            className="loader-video"
            autoPlay 
            muted
            loop={false}
            playsInline
          >
            <source 
              src="/cinematic-logo-animation-video-generation_dsnr9JhD (online-video-cutter.com).mp4" 
              type="video/mp4" 
            />
            Your browser does not support the video tag.
          </video>

          {/* Light glow effect */}
          <div className="light-glow"></div>
          
          {/* Additional shimmer effect */}
          <div className="shimmer-effect"></div>
        </div>
      </div>
    </div>
  );
}
