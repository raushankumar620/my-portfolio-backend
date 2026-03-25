import React from 'react';
import { Link } from 'react-router-dom';

const services = [
  {
    icon: 'fa-city',
    title: 'City Rides',
    desc: 'Fast and convenient electric cab rides for daily commuting within the city.',
  },
  {
    icon: 'fa-plane-departure',
    title: 'Airport Transfers',
    desc: 'Reliable airport pickups and drop-offs with comfortable electric vehicles.',
  },
  {
    icon: 'fa-road',
    title: 'Intercity Travel',
    desc: 'Long-distance electric cab services connecting nearby cities safely and efficiently.',
  },
  {
    icon: 'fa-map-location-dot',
    title: 'Tour & Travel Packages',
    desc: 'Special EV travel experiences designed for tourism, sightseeing, and group travel.',
  },
];

const whyChoose = [
  { icon: 'fa-leaf', text: '100% Eco-Friendly Electric Vehicles' },
  { icon: 'fa-tag', text: 'Affordable and Transparent Pricing' },
  { icon: 'fa-clock', text: '24/7 Booking Availability' },
  { icon: 'fa-volume-xmark', text: 'Smooth & Quiet Ride Experience' },
  { icon: 'fa-user-shield', text: 'Verified and Trained Drivers' },
  { icon: 'fa-headset', text: '24/7 Customer Support' },
];

const PRIMARY_BG = "bg-gradient-to-r from-emerald-500 to-blue-600";
const PRIMARY_TEXT = "text-emerald-600";
const PRIMARY_BTN = "bg-gradient-to-r from-emerald-500 to-blue-600 hover:from-emerald-600 hover:to-blue-700";
const NEUTRAL_TEXT = "text-gray-600";

export default function AboutUsPage() {
  return (
    <div className="bg-gradient-to-br from-slate-50 via-blue-50 to-emerald-50 min-h-screen">

      {/* Hero / Banner Section */}
      <section
        className="w-full bg-gradient-to-r from-emerald-600 to-blue-600 bg-cover bg-center py-20"
        style={{ backgroundImage: 'url(/about/inner-banner-bg.png)' }}
      >
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-white drop-shadow-lg">About Go ElectriQ</h1>
          <p className="mt-4 text-emerald-100 text-lg max-w-2xl mx-auto">
            Redefining the way people travel in cities — with clean, smart, and sustainable electric mobility.
          </p>
        </div>
      </section>

      {/* About Section */}
      <section className="py-16">
        <div className="container mx-auto px-4 flex flex-col md:flex-row items-center gap-12">
          <div className="md:w-1/2 flex justify-center">
            <img
              src="/car/car1.jpeg"
              alt="Go ElectriQ Electric Cab"
              className="rounded-2xl shadow-xl w-full max-w-md"
            />
          </div>
          <div className="md:w-1/2 space-y-5">
            <span className={`font-semibold uppercase tracking-wider text-sm ${PRIMARY_TEXT}`}>Who We Are</span>
            <h2 className="text-3xl md:text-4xl font-bold leading-tight">
              Combining Technology with <br className="hidden md:block" /> Eco-Friendly Transportation
            </h2>
            <p className={NEUTRAL_TEXT}>
              Go ElectriQ is a modern electric cab booking platform designed to redefine the way people travel in cities.
              Our goal is to combine advanced technology with eco-friendly transportation to create a smarter and cleaner
              mobility experience. By using electric vehicles, we help reduce pollution while providing passengers with
              comfortable, reliable, and affordable rides.
            </p>
            <p className={NEUTRAL_TEXT}>
              Transportation is one of the largest contributors to urban pollution. At Go ElectriQ, we believe the future
              of mobility must be sustainable and environmentally responsible. Our electric fleet produces zero tailpipe
              emissions, helping cities become greener and healthier places to live.
            </p>
            <p className={NEUTRAL_TEXT}>
              Whether you're commuting to work, heading to the airport, attending meetings, or exploring the city,
              Go ElectriQ provides a reliable transportation solution that fits your lifestyle.
            </p>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-16 bg-gradient-to-br from-blue-50 to-emerald-50">
        <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-2 gap-10">
          {/* Mission */}
          <div className="bg-white rounded-2xl shadow-md p-8 flex flex-col gap-4 border-t-4 border-blue-500">
            <div className={`${PRIMARY_BG} text-white rounded-full w-14 h-14 flex items-center justify-center text-2xl`}>
              <i className="fa-solid fa-bullseye"></i>
            </div>
            <h3 className="text-2xl font-bold">Our Mission</h3>
            <p className={NEUTRAL_TEXT}>
              Our mission is to accelerate the transition toward sustainable transportation by making electric mobility
              accessible, reliable, and affordable. We aim to reduce carbon emissions, improve urban air quality, and
              provide travelers with a smarter alternative to traditional transportation.
            </p>
          </div>
          {/* Vision */}
          <div className="bg-white rounded-2xl shadow-md p-8 flex flex-col gap-4 border-t-4 border-blue-500">
            <div className={`${PRIMARY_BG} text-white rounded-full w-14 h-14 flex items-center justify-center text-2xl`}>
              <i className="fa-solid fa-eye"></i>
            </div>
            <h3 className="text-2xl font-bold">Our Vision</h3>
            <p className={NEUTRAL_TEXT}>
              Our vision is to build one of India's most trusted electric mobility platforms and lead the future of
              zero-emission transportation. We envision cities where transportation is efficient, affordable, and
              environmentally friendly for every traveler.
            </p>
          </div>
        </div>
      </section>

      {/* What We Offer */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <span className={`font-semibold uppercase tracking-wider text-sm ${PRIMARY_TEXT}`}>Our Services</span>
            <h2 className="text-3xl md:text-4xl font-bold mt-2">What We Offer</h2>
            <p className={`mt-3 max-w-xl mx-auto ${NEUTRAL_TEXT}`}>
              Go ElectriQ offers a wide range of electric transportation services designed to meet different travel needs.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
            {services.map((service) => (
              <div
                key={service.title}
                className="bg-white rounded-2xl shadow-md flex flex-col items-center p-7 text-center hover:shadow-lg transition group"
              >
                <div className={`${PRIMARY_BG} text-white rounded-full w-16 h-16 flex items-center justify-center text-2xl mb-5 group-hover:scale-110 transition-transform`}>
                  <i className={`fa-solid ${service.icon}`}></i>
                </div>
                <h4 className="font-bold text-lg mb-2">{service.title}</h4>
                <p className={`text-sm ${NEUTRAL_TEXT}`}>{service.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-16 bg-gradient-to-r from-emerald-600 to-blue-600">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <span className="font-semibold uppercase tracking-wider text-sm text-emerald-200">Benefits</span>
            <h2 className="text-3xl md:text-4xl font-bold mt-2 text-white">Why Choose Go ElectriQ</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {whyChoose.map((item) => (
              <div
                key={item.text}
                className="bg-white bg-opacity-10 border border-white border-opacity-20 rounded-2xl flex items-center gap-4 p-5"
              >
                <div className="bg-white text-emerald-600 rounded-full w-12 h-12 flex items-center justify-center text-xl flex-shrink-0">
                  <i className={`fa-solid ${item.icon}`}></i>
                </div>
                <span className="text-black font-medium">{item.text}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Our Commitment */}
      <section className="py-16 bg-gradient-to-br from-emerald-50 to-blue-50">
        <div className="container mx-auto px-4 flex flex-col md:flex-row items-center gap-12">
          <div className="md:w-1/2 space-y-5">
            <span className={`font-semibold uppercase tracking-wider text-sm ${PRIMARY_TEXT}`}>Our Commitment</span>
            <h2 className="text-3xl md:text-4xl font-bold leading-tight">
              Building a Sustainable Future <br className="hidden md:block" /> Through Smart Mobility
            </h2>
            <p className={NEUTRAL_TEXT}>
              At Go ElectriQ, we are committed to building a sustainable future through smart mobility solutions.
              Our team continuously works on improving the platform, expanding our electric fleet, and delivering
              the best travel experience to our customers.
            </p>
            <p className={NEUTRAL_TEXT}>
              Every ride taken with Go ElectriQ is a step toward a cleaner planet and a smarter transportation system.
            </p>
          </div>
          <div className="md:w-1/2 grid grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl shadow-md p-6 flex flex-col items-center text-center">
              <span className="text-4xl font-bold text-emerald-600">0</span>
              <span className="text-sm text-gray-500 mt-1">Tailpipe Emissions</span>
            </div>
            <div className="bg-white rounded-2xl shadow-md p-6 flex flex-col items-center text-center">
              <span className="text-4xl font-bold text-emerald-600">24/7</span>
              <span className="text-sm text-gray-500 mt-1">Booking & Support</span>
            </div>
            <div className="bg-white rounded-2xl shadow-md p-6 flex flex-col items-center text-center">
              <span className="text-4xl font-bold text-emerald-600">100%</span>
              <span className="text-sm text-gray-500 mt-1">Electric Fleet</span>
            </div>
            <div className="bg-white rounded-2xl shadow-md p-6 flex flex-col items-center text-center">
              <span className="text-4xl font-bold text-emerald-600">✓</span>
              <span className="text-sm text-gray-500 mt-1">Verified Drivers</span>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-white/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to experience electric mobility?</h2>
          <p className={`mb-8 text-lg ${NEUTRAL_TEXT}`}>
            Book your ride today and be part of the green revolution.
          </p>
          <Link
            to="/cityride"
            className={`inline-block text-white text-lg font-semibold px-10 py-4 rounded-full shadow-lg transition ${PRIMARY_BTN}`}
          >
            Book Your Ride <i className="fa-solid fa-arrow-right ml-2"></i>
          </Link>
        </div>
      </section>

    </div>
  );
}
