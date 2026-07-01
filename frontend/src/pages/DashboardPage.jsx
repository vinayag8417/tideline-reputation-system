import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Star, MessageSquare, AlertCircle, ThumbsUp, ThumbsDown, TrendingUp, ChevronDown, CheckCircle2, Sparkles, MapPin } from 'lucide-react';

// --- Reusable Components ---

const StatCard = ({ title, value, icon, subtitle, colorClass = "" }) => (
  <div className={`glass-panel ${colorClass}`} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', fontWeight: '500' }}>{title}</span>
      <div style={{ color: 'var(--text-secondary)', opacity: 0.7 }}>{icon}</div>
    </div>
    <div style={{ fontSize: '2rem', fontWeight: '700', fontFamily: 'var(--font-serif)', color: 'var(--text-primary)' }}>{value}</div>
    {subtitle && <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{subtitle}</div>}
  </div>
);

const SentimentBar = ({ positive, neutral, negative }) => {
  const total = positive + neutral + negative;
  const pPct = (positive / total) * 100 || 0;
  const nPct = (neutral / total) * 100 || 0;
  const negPct = (negative / total) * 100 || 0;

  return (
    <div style={{ width: '100%' }}>
      <div style={{ display: 'flex', height: '12px', borderRadius: '6px', overflow: 'hidden', gap: '2px', background: 'var(--border-color)' }}>
        {pPct > 0 && <div style={{ width: `${pPct}%`, background: 'var(--positive)', transition: 'width 1s ease-out' }} title={`Positive: ${Math.round(pPct)}%`} />}
        {nPct > 0 && <div style={{ width: `${nPct}%`, background: 'var(--neutral)', transition: 'width 1s ease-out' }} title={`Neutral: ${Math.round(nPct)}%`} />}
        {negPct > 0 && <div style={{ width: `${negPct}%`, background: 'var(--negative)', transition: 'width 1s ease-out' }} title={`Negative: ${Math.round(negPct)}%`} />}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
        <span style={{ color: 'var(--positive)' }}>{Math.round(pPct)}% Positive</span>
        <span style={{ color: 'var(--neutral)' }}>{Math.round(nPct)}% Neutral</span>
        <span style={{ color: 'var(--negative)' }}>{Math.round(negPct)}% Negative</span>
      </div>
    </div>
  );
};

export default function DashboardPage() {
  const [searchParams] = useSearchParams();
  const business = searchParams.get('business');
  const city = searchParams.get('city');
  const navigate = useNavigate();

  const [reviews, setReviews] = useState([]);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [replies, setReplies] = useState({});
  const [replyingTo, setReplyingTo] = useState(null);

  useEffect(() => {
    if (!business || !city) {
      navigate('/');
      return;
    }
    fetchData();
  }, [business, city]);

  const fetchData = async () => {
    try {
      setLoading(true);
      // 1. Fetch Reviews
      const revRes = await fetch(`/api/reviews?business=${encodeURIComponent(business)}&city=${encodeURIComponent(city)}`);
      if (!revRes.ok) throw new Error("Failed to fetch reviews");
      const revData = await revRes.json();
      setReviews(revData.reviews);

      // 2. Analyze with Gemini
      const analysisRes = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ business, city, reviews: revData.reviews })
      });
      
      if (!analysisRes.ok) {
        const errData = await analysisRes.json();
        throw new Error(errData.error || "Analysis failed");
      }
      
      const analysisData = await analysisRes.json();
      setAnalysis(analysisData);
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSuggestReply = async (review, sentiment) => {
    try {
      setReplyingTo(review.id);
      const res = await fetch('/api/analyze/reply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ business, review, sentiment })
      });
      const data = await res.json();
      if (res.ok) {
        setReplies(prev => ({ ...prev, [review.id]: data.reply }));
      }
    } catch (err) {
      console.error("Failed to generate reply");
    } finally {
      setReplyingTo(null);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', gap: '24px' }}>
        <div style={{ width: '60px', height: '60px', borderRadius: '50%', border: '4px solid var(--border-color)', borderTopColor: 'var(--accent)', animation: 'spin 1s linear infinite' }}></div>
        <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
        <h2 style={{ color: 'var(--text-secondary)' }}>Analyzing Reputation...</h2>
        <p style={{ color: 'var(--text-secondary)', opacity: 0.7 }}>Our AI is reading through {business}'s reviews across platforms.</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', gap: '16px' }}>
        <AlertCircle size={48} color="var(--negative)" />
        <h2>Something went wrong</h2>
        <p style={{ color: 'var(--text-secondary)' }}>{error}</p>
        <button className="btn-secondary" onClick={() => navigate('/')}>Go Back</button>
      </div>
    );
  }

  // Calculate stats
  const avgRating = (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1);
  const posCount = analysis?.per_review?.filter(r => r.sentiment === 'positive').length || 0;
  const neuCount = analysis?.per_review?.filter(r => r.sentiment === 'neutral').length || 0;
  const negCount = analysis?.per_review?.filter(r => r.sentiment === 'negative').length || 0;
  const urgentCount = analysis?.per_review?.filter(r => r.priority === 'high').length || 0;

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 24px' }} className="animate-fade-in">
      {/* Header */}
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
        <div>
          <button className="btn-secondary" style={{ padding: '8px 16px', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', fontSize: '0.875rem' }} onClick={() => navigate('/')}>
            <ArrowLeft size={16} /> Back to Search
          </button>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '8px' }}>{business}</h1>
          <div style={{ display: 'flex', gap: '16px', color: 'var(--text-secondary)' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><MapPin size={16} /> {city}</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--accent)' }}><CheckCircle2 size={16} /> AI Analyzed</span>
          </div>
        </div>
      </header>

      {/* Top Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '24px', marginBottom: '40px' }}>
        <StatCard title="Total Mentions" value={reviews.length} icon={<MessageSquare size={24} />} subtitle="Across 5 platforms" />
        <StatCard title="Average Rating" value={avgRating} icon={<Star size={24} color="#f59e0b" />} subtitle="Out of 5.0" />
        <div className="glass-panel" style={{ gridColumn: 'span 2' }}>
          <div style={{ marginBottom: '16px', color: 'var(--text-secondary)', fontSize: '0.875rem', fontWeight: '500' }}>Sentiment Split</div>
          <SentimentBar positive={posCount} neutral={neuCount} negative={negCount} />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '32px' }}>
        {/* Main Content: Summaries & Reviews */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
          
          <div className="glass-panel" style={{ background: 'rgba(59, 130, 246, 0.05)', borderColor: 'rgba(59, 130, 246, 0.2)' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', color: 'var(--accent)' }}>
              <Sparkles size={20} /> AI Executive Summary
            </h3>
            <p style={{ fontSize: '1.125rem', lineHeight: '1.6', marginBottom: '24px' }}>{analysis?.overall_summary}</p>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
              <div style={{ background: 'rgba(0,0,0,0.2)', padding: '16px', borderRadius: '8px', borderLeft: '4px solid var(--positive)' }}>
                <h4 style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>What they love</h4>
                <p style={{ fontSize: '0.875rem', lineHeight: '1.5' }}>{analysis?.positive_summary}</p>
              </div>
              <div style={{ background: 'rgba(0,0,0,0.2)', padding: '16px', borderRadius: '8px', borderLeft: '4px solid var(--negative)' }}>
                <h4 style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>Where to improve</h4>
                <p style={{ fontSize: '0.875rem', lineHeight: '1.5' }}>{analysis?.negative_summary}</p>
              </div>
            </div>
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2>Recent Reviews</h2>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Showing {reviews.length} reviews</div>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {reviews.map(review => {
                const aiMeta = analysis?.per_review?.find(r => r.id === review.id) || {};
                return (
                  <div key={review.id} className="glass-panel" style={{ padding: '24px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '4px' }}>
                          <span style={{ fontWeight: '600' }}>{review.author}</span>
                          <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>on {review.source}</span>
                          <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>• {review.date}</span>
                        </div>
                        <div style={{ display: 'flex', color: '#f59e0b', fontSize: '1.25rem' }}>
                          {'★'.repeat(Math.round(review.rating))}{'☆'.repeat(5 - Math.round(review.rating))}
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        {aiMeta.sentiment && (
                          <span className={`badge ${aiMeta.sentiment}`}>{aiMeta.sentiment}</span>
                        )}
                        {aiMeta.priority === 'high' && (
                          <span className="badge negative" style={{ display: 'flex', gap: '4px', alignItems: 'center' }}><AlertCircle size={12}/> Urgent</span>
                        )}
                      </div>
                    </div>
                    
                    <p style={{ lineHeight: '1.6', marginBottom: '16px' }}>{review.text}</p>
                    
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '20px' }}>
                      {aiMeta.topics?.map(t => (
                        <span key={t} style={{ background: 'rgba(255,255,255,0.05)', padding: '4px 8px', borderRadius: '4px', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>#{t}</span>
                      ))}
                      {aiMeta.emotion && (
                        <span style={{ background: 'rgba(255,255,255,0.05)', padding: '4px 8px', borderRadius: '4px', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Feeling: {aiMeta.emotion}</span>
                      )}
                    </div>

                    <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
                      {replies[review.id] ? (
                        <div style={{ background: 'rgba(59, 130, 246, 0.05)', padding: '16px', borderRadius: '8px', border: '1px solid rgba(59, 130, 246, 0.2)' }}>
                          <div style={{ fontSize: '0.75rem', color: 'var(--accent)', fontWeight: '600', marginBottom: '8px', textTransform: 'uppercase' }}>AI Suggested Reply</div>
                          <p style={{ fontSize: '0.875rem', lineHeight: '1.5', fontStyle: 'italic', color: 'rgba(255,255,255,0.9)' }}>"{replies[review.id]}"</p>
                          <div style={{ display: 'flex', gap: '12px', marginTop: '12px' }}>
                            <button className="btn-secondary" style={{ padding: '6px 12px', fontSize: '0.75rem' }} onClick={() => navigator.clipboard.writeText(replies[review.id])}>Copy</button>
                            <button className="btn-secondary" style={{ padding: '6px 12px', fontSize: '0.75rem', border: 'none' }} onClick={() => handleSuggestReply(review, aiMeta.sentiment)}>Regenerate</button>
                          </div>
                        </div>
                      ) : (
                        <button 
                          className="btn-secondary" 
                          style={{ padding: '8px 16px', fontSize: '0.875rem', display: 'flex', gap: '8px', alignItems: 'center' }}
                          onClick={() => handleSuggestReply(review, aiMeta.sentiment)}
                          disabled={replyingTo === review.id}
                        >
                          {replyingTo === review.id ? <div style={{ width: '16px', height: '16px', border: '2px solid var(--text-secondary)', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }} /> : <Sparkles size={16} />}
                          Suggest Reply
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Sidebar: Recommendations & Themes */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          <div className="glass-panel">
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}><TrendingUp size={20} color="var(--accent)"/> Recommendations</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {analysis?.recommendations?.map((rec, i) => (
                <div key={i} style={{ borderBottom: i < analysis.recommendations.length - 1 ? '1px solid var(--border-color)' : 'none', paddingBottom: i < analysis.recommendations.length - 1 ? '16px' : '0' }}>
                  <h4 style={{ fontSize: '0.875rem', color: 'var(--text-primary)', marginBottom: '4px' }}>{rec.title}</h4>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>{rec.detail}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-panel">
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}><ThumbsUp size={20} color="var(--positive)"/> Top Compliments</h3>
            <ul style={{ paddingLeft: '20px', color: 'var(--text-secondary)', fontSize: '0.875rem', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {analysis?.top_compliments?.map((item, i) => <li key={i} style={{ lineHeight: '1.4' }}>{item}</li>)}
            </ul>
          </div>

          <div className="glass-panel">
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}><ThumbsDown size={20} color="var(--negative)"/> Top Complaints</h3>
            <ul style={{ paddingLeft: '20px', color: 'var(--text-secondary)', fontSize: '0.875rem', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {analysis?.top_complaints?.map((item, i) => <li key={i} style={{ lineHeight: '1.4' }}>{item}</li>)}
            </ul>
          </div>

        </div>
      </div>
    </div>
  );
}
