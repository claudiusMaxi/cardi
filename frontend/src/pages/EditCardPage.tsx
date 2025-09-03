import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Save, ArrowLeft, Eye, Palette, User, Mail, Twitter, Linkedin, Github, Instagram, Trash2 } from 'lucide-react';

interface Template {
  id: number;
  name: string;
  description: string;
  html_template: string;
  css_styles: string;
}

interface CardFormData {
  name: string;
  title: string;
  company: string;
  email: string;
  phone: string;
  website: string;
  address: string;
  bio: string;
  template_id: number;
  social_links: {
    twitter?: string;
    linkedin?: string;
    github?: string;
    instagram?: string;
    facebook?: string;
  };
  is_active: boolean;
}

export const EditCardPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [cardLoading, setCardLoading] = useState(true);
  const [formData, setFormData] = useState<CardFormData>({
    name: '',
    title: '',
    company: '',
    email: '',
    phone: '',
    website: '',
    address: '',
    bio: '',
    template_id: 1,
    social_links: {},
    is_active: true
  });

  useEffect(() => {
    fetchTemplates();
    if (id) {
      fetchCard();
    }
  }, [id]);

  const fetchTemplates = async () => {
    try {
      const response = await fetch('/api/templates');
      if (response.ok) {
        const data = await response.json();
        setTemplates(data);
      }
    } catch (error) {
      console.error('Error fetching templates:', error);
    }
  };

  const fetchCard = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/cards/${id}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const card = await response.json();
        setFormData({
          name: card.name || '',
          title: card.title || '',
          company: card.company || '',
          email: card.email || '',
          phone: card.phone || '',
          website: card.website || '',
          address: card.address || '',
          bio: card.bio || '',
          template_id: card.template_id || 1,
          social_links: card.social_links ? JSON.parse(card.social_links) : {},
          is_active: card.is_active ?? true
        });
      } else if (response.status === 404) {
        navigate('/cards');
      }
    } catch (error) {
      console.error('Error fetching card:', error);
      navigate('/cards');
    } finally {
      setCardLoading(false);
    }
  };

  const handleInputChange = (field: keyof CardFormData, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSocialLinkChange = (platform: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      social_links: {
        ...prev.social_links,
        [platform]: value
      }
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/cards/${id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...formData,
          social_links: JSON.stringify(formData.social_links)
        })
      });

      if (response.ok) {
        navigate('/cards');
      } else {
        console.error('Error updating card');
      }
    } catch (error) {
      console.error('Error updating card:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this card? This action cannot be undone.')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/cards/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        navigate('/cards');
      }
    } catch (error) {
      console.error('Error deleting card:', error);
    }
  };

  const selectedTemplate = templates.find(t => t.id === formData.template_id);

  const renderPreview = () => {
    if (!selectedTemplate) return null;

    let processedHtml = selectedTemplate.html_template;
    
    const replacements = {
      '{{name}}': formData.name || 'Your Name',
      '{{title}}': formData.title || 'Your Title',
      '{{company}}': formData.company || 'Your Company',
      '{{email}}': formData.email || 'your@email.com',
      '{{phone}}': formData.phone || '+1 234 567 8900',
      '{{website}}': formData.website || 'www.yourwebsite.com',
      '{{address}}': formData.address || 'Your Address',
      '{{bio}}': formData.bio || 'Your professional bio...',
      '{{twitter}}': formData.social_links.twitter || '#',
      '{{linkedin}}': formData.social_links.linkedin || '#',
      '{{github}}': formData.social_links.github || '#',
      '{{instagram}}': formData.social_links.instagram || '#',
      '{{facebook}}': formData.social_links.facebook || '#'
    };

    Object.entries(replacements).forEach(([placeholder, value]) => {
      processedHtml = processedHtml.replace(new RegExp(placeholder, 'g'), value);
    });

    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <style dangerouslySetInnerHTML={{ __html: selectedTemplate.css_styles }} />
        <div dangerouslySetInnerHTML={{ __html: processedHtml }} />
      </div>
    );
  };

  if (cardLoading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-4">
          <button
            onClick={() => navigate('/cards')}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft size={20} />
            Back to Cards
          </button>
        </div>
        
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Edit Business Card</h1>
            <p className="text-gray-600 mt-1">Update your digital business card information</p>
          </div>
          
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setPreviewMode(!previewMode)}
              className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
            >
              <Eye size={20} />
              {previewMode ? 'Edit' : 'Preview'}
            </button>
            
            <button
              onClick={handleDelete}
              className="flex items-center gap-2 px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors"
            >
              <Trash2 size={20} />
              Delete Card
            </button>
          </div>
        </div>
      </div>

      {previewMode ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Card Preview</h3>
              {renderPreview()}
            </div>
            
            <button
              onClick={() => setPreviewMode(false)}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Continue Editing
            </button>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Card Information</h3>
            <div className="space-y-4 text-sm">
              <div><span className="font-medium">Name:</span> {formData.name || 'Not specified'}</div>
              <div><span className="font-medium">Title:</span> {formData.title || 'Not specified'}</div>
              <div><span className="font-medium">Company:</span> {formData.company || 'Not specified'}</div>
              <div><span className="font-medium">Email:</span> {formData.email || 'Not specified'}</div>
              <div><span className="font-medium">Phone:</span> {formData.phone || 'Not specified'}</div>
              <div><span className="font-medium">Website:</span> {formData.website || 'Not specified'}</div>
              <div><span className="font-medium">Template:</span> {selectedTemplate?.name || 'None selected'}</div>
              <div><span className="font-medium">Status:</span> {formData.is_active ? 'Active' : 'Inactive'}</div>
            </div>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Form Fields */}
          <div className="lg:col-span-2 space-y-8">
            {/* Basic Information */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center gap-3 mb-6">
                <User className="text-blue-600" size={24} />
                <h2 className="text-xl font-semibold text-gray-900">Basic Information</h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="John Doe"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Job Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => handleInputChange('title', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Software Engineer"
                  />
                </div>
                
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Company *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.company}
                    onChange={(e) => handleInputChange('company', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Tech Company Inc."
                  />
                </div>
              </div>
            </div>

            {/* Contact Information */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center gap-3 mb-6">
                <Mail className="text-blue-600" size={24} />
                <h2 className="text-xl font-semibold text-gray-900">Contact Information</h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="john@example.com"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="+1 (555) 123-4567"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Website
                  </label>
                  <input
                    type="url"
                    value={formData.website}
                    onChange={(e) => handleInputChange('website', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="https://www.example.com"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Address
                  </label>
                  <input
                    type="text"
                    value={formData.address}
                    onChange={(e) => handleInputChange('address', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="123 Main St, City, State 12345"
                  />
                </div>
              </div>
            </div>

            {/* Social Media Links */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center gap-3 mb-6">
                <Twitter className="text-blue-600" size={24} />
                <h2 className="text-xl font-semibold text-gray-900">Social Media</h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <div className="flex items-center gap-2">
                      <Twitter size={16} />
                      Twitter
                    </div>
                  </label>
                  <input
                    type="url"
                    value={formData.social_links.twitter || ''}
                    onChange={(e) => handleSocialLinkChange('twitter', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="https://twitter.com/username"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <div className="flex items-center gap-2">
                      <Linkedin size={16} />
                      LinkedIn
                    </div>
                  </label>
                  <input
                    type="url"
                    value={formData.social_links.linkedin || ''}
                    onChange={(e) => handleSocialLinkChange('linkedin', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="https://linkedin.com/in/username"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <div className="flex items-center gap-2">
                      <Github size={16} />
                      GitHub
                    </div>
                  </label>
                  <input
                    type="url"
                    value={formData.social_links.github || ''}
                    onChange={(e) => handleSocialLinkChange('github', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="https://github.com/username"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <div className="flex items-center gap-2">
                      <Instagram size={16} />
                      Instagram
                    </div>
                  </label>
                  <input
                    type="url"
                    value={formData.social_links.instagram || ''}
                    onChange={(e) => handleSocialLinkChange('instagram', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="https://instagram.com/username"
                  />
                </div>
              </div>
            </div>

            {/* Bio */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Professional Bio</h2>
              <textarea
                value={formData.bio}
                onChange={(e) => handleInputChange('bio', e.target.value)}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Tell people about yourself, your expertise, and what you do..."
              />
            </div>
          </div>

          {/* Template Selection & Actions */}
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center gap-3 mb-6">
                <Palette className="text-blue-600" size={24} />
                <h2 className="text-xl font-semibold text-gray-900">Template</h2>
              </div>
              
              <div className="space-y-4">
                {templates.map(template => (
                  <div key={template.id} className="relative">
                    <input
                      type="radio"
                      id={`template-${template.id}`}
                      name="template"
                      value={template.id}
                      checked={formData.template_id === template.id}
                      onChange={(e) => handleInputChange('template_id', parseInt(e.target.value))}
                      className="sr-only"
                    />
                    <label
                      htmlFor={`template-${template.id}`}
                      className={`block p-4 border rounded-lg cursor-pointer transition-colors ${
                        formData.template_id === template.id
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="font-medium text-gray-900 capitalize">{template.name}</div>
                      <div className="text-sm text-gray-500 mt-1">{template.description}</div>
                    </label>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Settings</h2>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium text-gray-900">Active Status</div>
                    <div className="text-sm text-gray-500">Make this card publicly accessible</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={formData.is_active}
                    onChange={(e) => handleInputChange('is_active', e.target.checked)}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Save size={20} />
                {loading ? 'Saving Changes...' : 'Save Changes'}
              </button>
              
              <button
                type="button"
                onClick={() => setPreviewMode(true)}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              >
                <Eye size={20} />
                Preview Card
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
};

export default EditCardPage;