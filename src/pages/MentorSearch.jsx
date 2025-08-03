import { useState, useEffect } from 'react';
import { Search, Filter, ChevronLeft, ChevronRight, Star, Briefcase, MapPin } from 'lucide-react';

const MentorSearch = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIndustry, setSelectedIndustry] = useState('all');
  const [showFilters, setShowFilters] = useState(false);

  // Mock data for carousel
  const carouselData = [
    {
      id: 1,
      image: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=800&auto=format&fit=crop&q=60",
      title: "Expert Mentors",
      description: "Learn from industry professionals"
    },
    {
      id: 2,
      image: "https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=800&auto=format&fit=crop&q=60",
      title: "Personalized Guidance",
      description: "Get tailored advice for your career"
    },
    {
      id: 3,
      image: "https://images.unsplash.com/photo-1573497019230-a1abed19ceb0?w=800&auto=format&fit=crop&q=60",
      title: "Career Growth",
      description: "Accelerate your professional journey"
    }
  ];

  // Mock data for mentors
  const mentors = [
    {
      id: 1,
      name: "Sarah Johnson",
      industry: "Technology",
      experience: "15 years",
      rating: 4.9,
      image: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=800&auto=format&fit=crop&q=60",
      location: "San Francisco, CA",
      expertise: ["Software Development", "AI/ML", "Cloud Computing"]
    },
    {
      id: 2,
      name: "Michael Chen",
      industry: "Finance",
      experience: "12 years",
      rating: 4.8,
      image: "https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=800&auto=format&fit=crop&q=60",
      location: "New York, NY",
      expertise: ["Investment Banking", "Financial Analysis", "Risk Management"]
    },
    {
      id: 3,
      name: "Emily Rodriguez",
      industry: "Marketing",
      experience: "10 years",
      rating: 4.7,
      image: "https://images.unsplash.com/photo-1573497019230-a1abed19ceb0?w=800&auto=format&fit=crop&q=60",
      location: "Los Angeles, CA",
      expertise: ["Digital Marketing", "Brand Strategy", "Social Media"]
    }
  ];

  // Auto-rotate carousel
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % carouselData.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const industries = ["all", "Technology", "Finance", "Marketing", "Healthcare", "Education"];

  const filteredMentors = mentors.filter(mentor => {
    const matchesSearch = mentor.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesIndustry = selectedIndustry === 'all' || mentor.industry === selectedIndustry;
    return matchesSearch && matchesIndustry;
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      {/* Hero Section with Carousel */}
      <div className="relative h-[400px] md:h-[500px] overflow-hidden">
        {carouselData.map((slide, index) => (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-opacity duration-1000 ${
              index === currentSlide ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <img
              src={slide.image}
              alt={slide.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center">
              <div className="text-center text-white mb-8">
                <h2 className="text-3xl md:text-5xl font-bold mb-4">{slide.title}</h2>
                <p className="text-lg md:text-xl mb-8">{slide.description}</p>
              </div>
              
              {/* Search Section */}
              <div className="w-full max-w-3xl px-4">
                <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-4 border border-white/20">
                  <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1 relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300 w-5 h-5" />
                      <input
                        type="text"
                        placeholder="Search mentors by name..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-300 focus:outline-none focus:border-blue-500"
                      />
                    </div>
                    <div className="flex gap-4">
                      <select
                        value={selectedIndustry}
                        onChange={(e) => setSelectedIndustry(e.target.value)}
                        className="px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:border-blue-500"
                      >
                        {industries.map(industry => (
                          <option key={industry} value={industry} className="bg-gray-800">
                            {industry.charAt(0).toUpperCase() + industry.slice(1)}
                          </option>
                        ))}
                      </select>
                      <button
                        onClick={() => setShowFilters(!showFilters)}
                        className="px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white hover:bg-white/20 transition-colors flex items-center gap-2"
                      >
                        <Filter className="w-5 h-5" />
                        Filters
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
        
        {/* Carousel Navigation */}
        {/* <button
          onClick={() => setCurrentSlide((prev) => (prev - 1 + carouselData.length) % carouselData.length)}
          className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/30 p-2 rounded-full text-white"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <button
          onClick={() => setCurrentSlide((prev) => (prev + 1) % carouselData.length)}
          className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/30 p-2 rounded-full text-white"
        >
          <ChevronRight className="w-6 h-6" />
        </button> */}
      </div>

      {/* Mentors Grid */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMentors.map(mentor => (
            <div key={mentor.id} className="bg-white/5 backdrop-blur-lg rounded-xl p-6 border border-white/10 hover:border-blue-500/50 transition-colors">
              <div className="flex items-start gap-4">
                <img
                  src={mentor.image}
                  alt={mentor.name}
                  className="w-20 h-20 rounded-full object-cover border-2 border-blue-500/50"
                />
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-white mb-1">{mentor.name}</h3>
                  <div className="flex items-center gap-2 text-gray-400 mb-2">
                    <Briefcase className="w-4 h-4" />
                    <span>{mentor.industry}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-400 mb-3">
                    <MapPin className="w-4 h-4" />
                    <span>{mentor.location}</span>
                  </div>
                  <div className="flex items-center gap-1 text-yellow-400 mb-3">
                    <Star className="w-4 h-4 fill-current" />
                    <span className="text-white">{mentor.rating}</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {mentor.expertise.map((skill, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 bg-blue-500/20 text-blue-400 rounded-full text-sm"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              <button className="w-full mt-4 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors">
                Connect
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MentorSearch; 