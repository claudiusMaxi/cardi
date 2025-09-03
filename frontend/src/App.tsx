import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom';
import { useKeycloak } from './contexts/KeycloakContext';
// import CardsPage from './pages/CardsPage';
// import CreateCardPage from './pages/CreateCardPage';
// import EditCardPage from './pages/EditCardPage';
// import PublicCardPage from './pages/PublicCardPage';

// Simple card creation component
function CreateCardComponent({ keycloak, authenticated, login, logout, user }: { keycloak: any; authenticated: boolean; login: () => void; logout: () => void; user: any }) {
  const [formData, setFormData] = useState({
    name: '',
    title: '',
    company: '',
    email: '',
    phone: '',
    website: '',
    bio: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:3001'}/api/cards`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${keycloak?.token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...formData,
          template_id: 1,
          is_active: true
        })
      });

      if (response.ok) {
        alert('Business card created successfully!');
        setFormData({ name: '', title: '', company: '', email: '', phone: '', website: '', bio: '' });
      } else {
        alert('Failed to create card. Please try again.');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Failed to create card. Please check your connection.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <NavBar authenticated={authenticated} login={login} logout={logout} user={user} />
      <div className="max-w-4xl mx-auto p-8">
        <h1 className="text-3xl font-bold mb-8">Create Business Card</h1>
      
      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium mb-2">Full Name *</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
              placeholder="John Doe"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">Job Title *</label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({...formData, title: e.target.value})}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
              placeholder="Software Engineer"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">Company *</label>
            <input
              type="text"
              required
              value={formData.company}
              onChange={(e) => setFormData({...formData, company: e.target.value})}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
              placeholder="Tech Company Inc."
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">Email *</label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
              placeholder="john@example.com"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">Phone</label>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({...formData, phone: e.target.value})}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
              placeholder="+1 (555) 123-4567"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">Website</label>
            <input
              type="url"
              value={formData.website}
              onChange={(e) => setFormData({...formData, website: e.target.value})}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
              placeholder="https://www.example.com"
            />
          </div>
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-2">Bio</label>
          <textarea
            value={formData.bio}
            onChange={(e) => setFormData({...formData, bio: e.target.value})}
            rows={4}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
            placeholder="Tell people about yourself..."
          />
        </div>
        
        <div className="flex gap-4">
          <button
            type="submit"
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium"
          >
            Create Business Card
          </button>
          <Link
            to="/cards"
            className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-6 py-3 rounded-lg font-medium"
          >
            Cancel
          </Link>
        </div>
      </form>
      </div>
    </div>
  );
}

function NavBar({ authenticated, login, logout, user }: { authenticated: boolean; login: () => void; logout: () => void; user: any }) {
  return (
    <nav className="bg-white shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex">
            <div className="flex-shrink-0 flex items-center">
              <Link to="/" className="text-xl font-bold text-gray-900 hover:text-gray-700">
                CardFlow
              </Link>
            </div>
            {authenticated && (
              <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
                <Link to="/dashboard" className="text-gray-500 hover:text-gray-700 px-3 py-2 rounded-md text-sm font-medium">
                  Dashboard
                </Link>
                <Link to="/cards" className="text-gray-500 hover:text-gray-700 px-3 py-2 rounded-md text-sm font-medium">
                  My Cards
                </Link>
                <Link to="/cards/create" className="text-gray-500 hover:text-gray-700 px-3 py-2 rounded-md text-sm font-medium">
                  Create Card
                </Link>
              </div>
            )}
          </div>
          <div className="flex items-center space-x-4">
            {authenticated ? (
              <>
                <span className="text-gray-700">Welcome, {user?.firstName || user?.username}!</span>
                <button 
                  onClick={logout}
                  className="bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-md text-sm font-medium"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <button 
                  onClick={login}
                  className="text-gray-500 hover:text-gray-700 px-3 py-2 rounded-md text-sm font-medium"
                >
                  Login
                </button>
                <button 
                  onClick={login}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-md text-sm font-medium"
                >
                  Sign Up
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

function HomePage({ authenticated, login, logout, user }: { authenticated: boolean; login: () => void; logout: () => void; user: any }) {

  return (
    <div className="min-h-screen bg-gray-50">
      <NavBar authenticated={authenticated} login={login} logout={logout} user={user} />

      <main>
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0">
            <div className="text-center">
              <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
                Welcome to CardFlow
              </h2>
              <p className="mt-4 text-lg text-gray-600">
                Create and share beautiful digital business cards
              </p>
              <div className="mt-8">
                <Link 
                  to="/register"
                  className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700"
                >
                  Get Started
                </Link>
              </div>
            </div>

            <div className="mt-16 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
              <div className="text-center">
                <div className="mx-auto h-12 w-12 text-blue-600">
                  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 4V2a1 1 0 011-1h8a1 1 0 011 1v2h4a1 1 0 011 1v16a1 1 0 01-1 1H3a1 1 0 01-1-1V5a1 1 0 011-1h4z" />
                  </svg>
                </div>
                <h3 className="mt-4 text-lg font-medium text-gray-900">Easy to Create</h3>
                <p className="mt-2 text-base text-gray-500">
                  Design your digital business card in minutes with our intuitive interface.
                </p>
              </div>

              <div className="text-center">
                <div className="mx-auto h-12 w-12 text-blue-600">
                  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" />
                  </svg>
                </div>
                <h3 className="mt-4 text-lg font-medium text-gray-900">Easy to Share</h3>
                <p className="mt-2 text-base text-gray-500">
                  Share your card instantly via QR code, link, or direct contact sharing.
                </p>
              </div>

              <div className="text-center">
                <div className="mx-auto h-12 w-12 text-blue-600">
                  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                <h3 className="mt-4 text-lg font-medium text-gray-900">Analytics</h3>
                <p className="mt-2 text-base text-gray-500">
                  Track views and engagement with detailed analytics for your cards.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="bg-white border-t border-gray-200">
        <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
          <p className="text-center text-sm text-gray-500">
            © 2024 CardFlow. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

function LoginRedirect({ login }: { login: () => void }) {
  React.useEffect(() => {
    login();
  }, [login]);
  
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">Redirecting to login...</p>
      </div>
    </div>
  );
}

function RegisterRedirect({ register }: { register: () => void }) {
  React.useEffect(() => {
    register();
  }, [register]);
  
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">Redirecting to registration...</p>
      </div>
    </div>
  );
}

function AppRoutes({ authenticated, login, register, logout, user, keycloak }: { authenticated: boolean; login: () => void; register: () => void; logout: () => void; user: any; keycloak: any }) {
  return (
    <Routes>
      <Route path="/" element={<HomePage authenticated={authenticated} login={login} logout={logout} user={user} />} />
      <Route path="/login" element={<LoginRedirect login={login} />} />
      <Route path="/register" element={<RegisterRedirect register={register} />} />
      
      {/* Protected routes */}
      <Route 
        path="/dashboard" 
        element={
          authenticated ? (
            <div className="min-h-screen bg-gray-50">
              <NavBar authenticated={authenticated} login={login} logout={logout} user={user} />
              <div className="p-8">
                <h1 className="text-2xl font-bold mb-4">Dashboard</h1>
                <p>Welcome, {user?.preferred_username}!</p>
                <p>Roles: {user?.realm_access?.roles?.join(', ')}</p>
                <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                    <h3 className="text-lg font-medium text-gray-900 mb-2">My Business Cards</h3>
                    <p className="text-gray-600 mb-4">Create and manage your digital business cards</p>
                    <Link to="/cards" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm">
                      View Cards
                    </Link>
                  </div>
                  <div className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Create New Card</h3>
                    <p className="text-gray-600 mb-4">Design a new business card from templates</p>
                    <Link to="/cards/create" className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm">
                      Create Card
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <Navigate to="/" replace />
          )
        }
      />
      <Route 
        path="/cards" 
        element={
          authenticated ? (
            <div className="min-h-screen bg-gray-50">
              <NavBar authenticated={authenticated} login={login} logout={logout} user={user} />
              <div className="p-8">
                <h1 className="text-2xl font-bold mb-4">My Business Cards</h1>
                <p>Cards will appear here once created</p>
                <Link to="/cards/create" className="mt-4 inline-block bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md">
                  Create New Card
                </Link>
              </div>
            </div>
          ) : (
            <Navigate to="/" replace />
          )
        }
      />
      <Route 
        path="/cards/create" 
        element={authenticated ? <CreateCardComponent keycloak={keycloak} authenticated={authenticated} login={login} logout={logout} user={user} /> : <Navigate to="/" replace />}
      />
      <Route 
        path="/cards/:id/edit" 
        element={
          authenticated ? (
            <div className="min-h-screen bg-gray-50">
              <NavBar authenticated={authenticated} login={login} logout={logout} user={user} />
              <div className="p-8">
                <h1 className="text-2xl font-bold mb-4">Edit Business Card</h1>
                <p>Card editing will be implemented soon</p>
              </div>
            </div>
          ) : (
            <Navigate to="/" replace />
          )
        }
      />
      
      {/* Public routes */}
      <Route 
        path="/card/:id" 
        element={
          <div className="min-h-screen bg-gray-50 p-8">
            <h1 className="text-2xl font-bold mb-4">Public Business Card</h1>
            <p>Public card view will be shown here</p>
          </div>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  const { keycloak, user, loading, authenticated, login, logout } = useKeycloak();

  const register = async () => {
    if (keycloak) {
      await keycloak.register({
        redirectUri: window.location.origin + '/dashboard'
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading authentication...</p>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <div className="App">
        <AppRoutes authenticated={authenticated} login={login} register={register} logout={logout} user={user} keycloak={keycloak} />
      </div>
    </Router>
  );
}

export default App;