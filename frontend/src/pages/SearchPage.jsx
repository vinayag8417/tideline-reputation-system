import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, Globe, Sparkles } from 'lucide-react';

export default function SearchPage() {
  const [business, setBusiness] = useState('');
  const [city, setCity] = useState('');
  const [url, setUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (!business || !city) return;
    
    setIsLoading(true);
    // Simulate a brief loading state for the animation
    setTimeout(() => {
      navigate(`/dashboard?business=${encodeURIComponent(business)}&city=${encodeURIComponent(city)}`);
    }, 800);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', padding: '24px' }}>
      <div style={{ textAlign: 'center', marginBottom: '48px' }} className="animate-fade-in stagger-1">
        <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(59, 130, 246, 0.1)', color: 'var(--accent)', padding: '8px 16px', borderRadius: '24px', marginBottom: '24px', fontWeight: '500', fontSize: '0.875rem' }}>
          <Sparkles size={16} style={{ marginRight: '8px' }} />
          AI-Powered Online Reputation Management
        </div>
        <h1 style={{ fontSize: '3.5rem', marginBottom: '16px', letterSpacing: '-0.02em' }}>
          Tideline
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.25rem', maxWidth: '500px', margin: '0 auto', lineHeight: '1.6' }}>
          Understand your customer sentiment, aggregate reviews, and generate AI replies in seconds.
        </p>
      </div>

      <div className="glass-panel animate-fade-in stagger-2" style={{ width: '100%', maxWidth: '600px', padding: '40px' }}>
        <form onSubmit={handleSearch} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)', fontSize: '0.875rem', fontWeight: '500' }}>Business Name *</label>
            <div style={{ position: 'relative' }}>
              <Search size={20} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
              <input 
                type="text" 
                className="input-field" 
                placeholder="e.g. Bombay Canteen" 
                style={{ paddingLeft: '48px' }}
                value={business}
                onChange={e => setBusiness(e.target.value)}
                required
              />
            </div>
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)', fontSize: '0.875rem', fontWeight: '500' }}>City / Location *</label>
              <div style={{ position: 'relative' }}>
                <MapPin size={20} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                <input 
                  type="text" 
                  className="input-field" 
                  placeholder="e.g. Mumbai" 
                  style={{ paddingLeft: '48px' }}
                  value={city}
                  onChange={e => setCity(e.target.value)}
                  required
                />
              </div>
            </div>
            
            <div>
              <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)', fontSize: '0.875rem', fontWeight: '500' }}>Website URL (Optional)</label>
              <div style={{ position: 'relative' }}>
                <Globe size={20} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                <input 
                  type="url" 
                  className="input-field" 
                  placeholder="https://..." 
                  style={{ paddingLeft: '48px' }}
                  value={url}
                  onChange={e => setUrl(e.target.value)}
                />
              </div>
            </div>
          </div>

          <button 
            type="submit" 
            className="btn-primary" 
            style={{ marginTop: '16px', padding: '16px', fontSize: '1.125rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
            disabled={isLoading || !business || !city}
          >
            {isLoading ? 'Analyzing Reputation...' : 'Generate Dashboard'}
          </button>
        </form>
      </div>
      
      <div className="animate-fade-in stagger-3" style={{ marginTop: '48px', color: 'var(--text-secondary)', fontSize: '0.875rem', display: 'flex', gap: '24px' }}>
        <span>✔ Aggregates 5+ Platforms</span>
        <span>✔ Live Sentiment AI</span>
        <span>✔ Smart Reply Suggestions</span>
      </div>
    </div>
  );
}
