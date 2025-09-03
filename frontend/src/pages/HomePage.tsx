import React from 'react';
import { Link } from 'react-router-dom';
import { 
  CreditCardIcon,
  QrCodeIcon,
  ChartBarIcon,
  ShieldCheckIcon,
  GlobeAltIcon,
  SparklesIcon,
} from '@heroicons/react/24/outline';

export const HomePage: React.FC = () => {
  const features = [
    {
      icon: CreditCardIcon,
      title: '8 Beautiful Templates',
      description: 'Choose from professionally designed templates including Minimalist, Corporate, Creative, and more.',
    },
    {
      icon: QrCodeIcon,
      title: 'QR Code Generation',
      description: 'Automatically generate QR codes for easy sharing of your business cards.',
    },
    {
      icon: ChartBarIcon,
      title: 'Analytics & Insights',
      description: 'Track views, unique visitors, and engagement with detailed analytics.',
    },
    {
      icon: ShieldCheckIcon,
      title: 'GDPR Compliant',
      description: 'Full GDPR compliance with data export, deletion, and consent management.',
    },
    {
      icon: GlobeAltIcon,
      title: 'On-Premise Ready',
      description: 'Deploy on your own infrastructure with complete control over your data.',
    },
    {
      icon: SparklesIcon,
      title: 'Admin Dashboard',
      description: 'Comprehensive admin tools for user management and bulk operations.',
    },
  ];

  const templates = [
    { name: 'Minimalist', color: 'from-gray-100 to-gray-200', textColor: 'text-gray-800' },
    { name: 'Corporate', color: 'from-blue-500 to-purple-600', textColor: 'text-white' },
    { name: 'Creative', color: 'from-pink-500 to-orange-400', textColor: 'text-white' },
    { name: 'Dark Mode', color: 'from-gray-900 to-black', textColor: 'text-green-400' },
    { name: 'Glass Morphism', color: 'from-blue-400 to-purple-500', textColor: 'text-white' },
    { name: 'Classic', color: 'from-yellow-100 to-yellow-200', textColor: 'text-gray-800' },
    { name: 'Tech', color: 'from-green-900 to-black', textColor: 'text-green-400' },
    { name: 'Nature', color: 'from-green-400 to-blue-500', textColor: 'text-white' },
  ];

  return (
    <div className="min-h-screen">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-sm">C</span>
                </div>
                <span className="font-bold text-xl gradient-text">Cardi</span>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Link to="/templates" className="text-gray-600 hover:text-gray-900">
                Templates
              </Link>
              <Link to="/login" className="text-gray-600 hover:text-gray-900">
                Sign In
              </Link>
              <Link to="/register" className="btn-primary">
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center">
            <h1 className="text-5xl md:text-7xl font-bold gradient-text mb-6">
              Share Your Business Cards Online
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Create stunning digital business cards with professional templates. 
              Share via QR codes, track analytics, and maintain full GDPR compliance.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/register" className="btn-primary text-lg px-8 py-4">
                Create Your Card
              </Link>
              <Link to="/templates" className="btn-secondary text-lg px-8 py-4">
                View Templates
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Template Preview */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              8 Beautiful Templates
            </h2>
            <p className="text-xl text-gray-600">
              Choose from professionally designed templates that suit your style
            </p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {templates.map((template) => (
              <div
                key={template.name}
                className={`aspect-[3/4] rounded-2xl bg-gradient-to-br ${template.color} p-6 flex items-end shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-2`}
              >
                <div>
                  <h3 className={`font-semibold text-lg ${template.textColor}`}>
                    {template.name}
                  </h3>
                  <p className={`text-sm opacity-75 ${template.textColor}`}>
                    Professional Design
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Everything You Need
            </h2>
            <p className="text-xl text-gray-600">
              Powerful features for modern business card sharing
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature) => (
              <div key={feature.title} className="glass-card p-6 hover:shadow-xl transition-shadow">
                <feature.icon className="w-12 h-12 text-blue-600 mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <div className="glass-card p-12 rounded-3xl">
            <h2 className="text-4xl font-bold gradient-text mb-6">
              Ready to Get Started?
            </h2>
            <p className="text-xl text-gray-600 mb-8">
              Join thousands of professionals sharing their business cards online
            </p>
            <Link to="/register" className="btn-primary text-lg px-8 py-4">
              Create Your First Card
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 sm:px-6 lg:px-8 border-t border-gray-200">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-2 mb-4 md:mb-0">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">C</span>
              </div>
              <span className="font-bold text-xl gradient-text">Cardi</span>
            </div>
            <div className="flex space-x-6 text-gray-600">
              <Link to="/templates" className="hover:text-gray-900">Templates</Link>
              <Link to="/login" className="hover:text-gray-900">Sign In</Link>
              <Link to="/register" className="hover:text-gray-900">Register</Link>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-gray-200 text-center text-gray-600">
            <p>&copy; 2024 Cardi Business Cards. GDPR Compliant. On-Premise Ready.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};