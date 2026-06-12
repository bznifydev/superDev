/**
 * Landing Page - SaaS Idea Evaluator
 * Public-facing homepage with hero, form, features, and FAQ
 */

'use client';

import Link from 'next/link';
import { useSession } from '@auth0/nextjs-auth0/client';
import { useState } from 'react';

export default function HomePage() {
  const { user, isLoading } = useSession();
  const [formStep, setFormStep] = useState(1);
  const [formData, setFormData] = useState({
    ideaDescription: '',
    targetCustomers: '',
    targetRegion: 'US',
    businessModel: '',
    currentStage: 'idea_only',
    existingResults: ''
  });

  const handleInputChange = (e: any) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    
    if (!user) {
      window.location.href = '/api/auth/login';
      return;
    }

    try {
      const response = await fetch('/api/evaluations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        window.location.href = '/dashboard';
      } else {
        alert('Failed to submit evaluation');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('An error occurred');
    }
  };

  return (
    <div className="landing-page">
      {/* Header */}
      <header className="landing-header">
        <div className="header-container">
          <div className="logo">
            <span className="logo-icon">💡</span>
            <span className="logo-text">IdeaEvaluator</span>
          </div>
          <nav className="nav-links">
            <a href="#how-it-works">How it Works</a>
            <a href="#pricing">Pricing</a>
            <a href="#faq">FAQ</a>
            {!isLoading && user ? (
              <>
                <Link href="/dashboard" className="nav-btn">Dashboard</Link>
                <Link href="/api/auth/logout" className="nav-btn nav-logout">Logout</Link>
              </>
            ) : (
              <>
                <Link href="/api/auth/login" className="nav-btn">Sign In</Link>
                <Link href="/api/auth/login" className="nav-btn nav-signup">Get Started</Link>
              </>
            )}
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="hero">
        <div className="hero-container">
          <div className="hero-content">
            <h1>Validate Your SaaS Idea in Minutes</h1>
            <p className="hero-subtitle">
              Get instant, data-driven evaluation scores and actionable insights for your service business idea. Built for US & EU markets.
            </p>
            <div className="hero-ctas">
              <button className="cta-primary" onClick={() => {
                if (!user) window.location.href = '/api/auth/login';
                else document.querySelector('.eval-form')?.scrollIntoView({ behavior: 'smooth' });
              }}>
                Evaluate Your Idea Now
              </button>
              <a href="#results" className="cta-secondary">See Example Results →</a>
            </div>
            <div className="hero-stats">
              <div className="stat">
                <span className="stat-number">500+</span>
                <span className="stat-label">Ideas Evaluated</span>
              </div>
              <div className="stat">
                <span className="stat-number">95%</span>
                <span className="stat-label">Actionable Insights</span>
              </div>
              <div className="stat">
                <span className="stat-number">&lt;2 min</span>
                <span className="stat-label">Time to Results</span>
              </div>
            </div>
          </div>
          <div className="hero-illustration">
            <div className="illustration-box">
              <div className="illustration-content">
                <div className="chart-bars">
                  <div className="bar" style={{ height: '60%' }}></div>
                  <div className="bar" style={{ height: '75%' }}></div>
                  <div className="bar" style={{ height: '45%' }}></div>
                  <div className="bar" style={{ height: '85%' }}></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Evaluation Form */}
      <section className="eval-form-section eval-form" id="form">
        <div className="form-container">
          <h2>Start Your Evaluation</h2>
          <p className="form-subtitle">Answer a few questions about your idea and get detailed analysis instantly.</p>
          
          <form onSubmit={handleSubmit} className="evaluation-form">
            {formStep === 1 && (
              <div className="form-step">
                <div className="form-group">
                  <label>What's your SaaS/Service idea?</label>
                  <textarea
                    name="ideaDescription"
                    value={formData.ideaDescription}
                    onChange={handleInputChange}
                    placeholder="E.g., An AI receptionist for HVAC contractors that handles customer calls 24/7..."
                    rows={4}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Who are your target customers?</label>
                  <textarea
                    name="targetCustomers"
                    value={formData.targetCustomers}
                    onChange={handleInputChange}
                    placeholder="E.g., Small HVAC contractors in the US Midwest with 5-50 employees..."
                    rows={3}
                    required
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Target Region</label>
                    <select name="targetRegion" value={formData.targetRegion} onChange={handleInputChange} required>
                      <option value="US">United States</option>
                      <option value="EU">Europe</option>
                      <option value="Both">Both US & EU</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Current Stage</label>
                    <select name="currentStage" value={formData.currentStage} onChange={handleInputChange} required>
                      <option value="idea_only">Idea Only</option>
                      <option value="prototype">Prototype</option>
                      <option value="mvp_users">MVP with Users</option>
                      <option value="live_paying">Live with Paying Customers</option>
                    </select>
                  </div>
                </div>

                <button type="button" className="btn-next" onClick={() => setFormStep(2)}>
                  Next Step →
                </button>
              </div>
            )}

            {formStep === 2 && (
              <div className="form-step">
                <div className="form-group">
                  <label>Business Model</label>
                  <textarea
                    name="businessModel"
                    value={formData.businessModel}
                    onChange={handleInputChange}
                    placeholder="E.g., $99/month subscription per company, or per-call pricing model..."
                    rows={3}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Any Existing Traction? (Optional)</label>
                  <textarea
                    name="existingResults"
                    value={formData.existingResults}
                    onChange={handleInputChange}
                    placeholder="E.g., 50 waitlist signups, 5 beta users, $10k MRR, 3 customer interviews..."
                    rows={3}
                  />
                </div>

                <div className="form-buttons">
                  <button type="button" className="btn-back" onClick={() => setFormStep(1)}>
                    ← Back
                  </button>
                  <button type="submit" className="btn-submit">
                    Get Your Evaluation
                  </button>
                </div>
              </div>
            )}
          </form>
        </div>
      </section>

      {/* How It Works */}
      <section className="how-it-works" id="how-it-works">
        <div className="container">
          <h2>How It Works</h2>
          <div className="steps-grid">
            <div className="step-card">
              <div className="step-number">1</div>
              <h3>Describe Your Idea</h3>
              <p>Tell us about your SaaS or service offering in 2–3 sentences.</p>
            </div>
            <div className="step-card">
              <div className="step-number">2</div>
              <h3>Define Your Market</h3>
              <p>Specify your target customers, region, and business model.</p>
            </div>
            <div className="step-card">
              <div className="step-number">3</div>
              <h3>Get Instant Analysis</h3>
              <p>Receive detailed scores across 6 critical dimensions in seconds.</p>
            </div>
            <div className="step-card">
              <div className="step-number">4</div>
              <h3>Actionable Next Steps</h3>
              <p>Get clear recommendations on validation, pricing, and go-to-market.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="features">
        <div className="container">
          <h2>What You Get</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">📊</div>
              <h3>6 Dimension Analysis</h3>
              <p>Market Validation, Customer Acceptance, Service Strength, Demand Viability, Regulatory Fit & Operational Health</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🎯</div>
              <h3>Numeric Scores</h3>
              <p>0–100 scores with Clear labels (Strong / Medium / Weak) for each dimension and overall idea</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">💡</div>
              <h3>Smart Recommendations</h3>
              <p>3–7 actionable next steps tailored to your specific idea and market position</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🌍</div>
              <h3>US/EU Market Focus</h3>
              <p>Evaluation criteria specifically designed for service businesses in US and European markets</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📈</div>
              <h3>UI/Design Specs</h3>
              <p>Get detailed landing page and dashboard architecture recommendations for your idea</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🔐</div>
              <h3>Private & Secure</h3>
              <p>Your evaluation data is encrypted and private. Only you can access your results.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Sample Results */}
      <section className="sample-results" id="results">
        <div className="container">
          <h2>Sample Evaluation Result</h2>
          <p className="sample-subtitle">This is what a typical evaluation looks like</p>
          
          <div className="result-grid">
            <div className="result-card">
              <h4>Market Validation</h4>
              <div className="score-display">
                <span className="score-number" style={{ color: '#22c55e' }}>82</span>
                <span className="score-label">Strong</span>
              </div>
              <p>Strong market demand signals identified. The problem is frequent and painful for HVAC contractors.</p>
            </div>

            <div className="result-card">
              <h4>Customer Acceptance</h4>
              <div className="score-display">
                <span className="score-number" style={{ color: '#3b82f6' }}>76</span>
                <span className="score-label">Strong</span>
              </div>
              <p>Well-defined ICP with strong early traction signals suggesting product-market fit potential.</p>
            </div>

            <div className="result-card">
              <h4>Service Strength</h4>
              <div className="score-display">
                <span className="score-number" style={{ color: '#22c55e' }}>78</span>
                <span className="score-label">Strong</span>
              </div>
              <p>Differentiated value proposition with clear ROI and competitive advantages over existing solutions.</p>
            </div>

            <div className="result-card">
              <h4>Demand Viability</h4>
              <div className="score-display">
                <span className="score-number" style={{ color: '#3b82f6' }}>74</span>
                <span className="score-label">Strong</span>
              </div>
              <p>Sustainable unit economics with recurring revenue model and healthy LTV/CAC potential.</p>
            </div>
          </div>

          <div className="overall-result">
            <h3>Overall Evaluation</h3>
            <div className="overall-score">
              <span className="score-big">76</span>
              <div className="score-info">
                <p className="score-verdict">Strong Idea with Good Potential</p>
                <p className="score-comment">A solid SaaS concept with real market demand and execution potential. Focus on rapid customer acquisition and retention.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="faq" id="faq">
        <div className="container">
          <h2>Frequently Asked Questions</h2>
          <div className="faq-grid">
            <div className="faq-item">
              <h4>How is my idea evaluated?</h4>
              <p>We use a proprietary algorithm that analyzes 6 key dimensions specific to US/EU service businesses: Market Validation, Customer Acceptance, Service Strength, Demand Viability, Regulatory Fit, and Operational Health.</p>
            </div>

            <div className="faq-item">
              <h4>Is my data private?</h4>
              <p>Yes. All your evaluations and data are private and encrypted. Only you can access your results. We never share your ideas with third parties.</p>
            </div>

            <div className="faq-item">
              <h4>Can I evaluate multiple ideas?</h4>
              <p>Yes! With a free account you can evaluate up to 3 ideas per month. Paid plans allow unlimited evaluations with additional features.</p>
            </div>

            <div className="faq-item">
              <h4>What if my idea scores low?</h4>
              <p>Low scores come with specific, actionable recommendations. Our next steps suggest validation experiments, market research, and pivots to strengthen your idea.</p>
            </div>

            <div className="faq-item">
              <h4>Is this AI-generated?</h4>
              <p>Our evaluation engine combines domain expertise, research data, and algorithms trained on successful SaaS/service businesses. It's smarter than pure AI, more scalable than manual review.</p>
            </div>

            <div className="faq-item">
              <h4>What markets do you cover?</h4>
              <p>We specialize in service businesses targeting US and EU markets: HVAC, plumbing, cleaning, agencies, professional services, local services, and B2B SaaS tools for these industries.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Footer */}
      <section className="cta-footer">
        <div className="container">
          <h2>Ready to Validate Your Idea?</h2>
          <p>Join 500+ founders building service businesses in the US and Europe.</p>
          {!isLoading && user ? (
            <Link href="/dashboard" className="cta-button">
              Go to Dashboard
            </Link>
          ) : (
            <Link href="/api/auth/login" className="cta-button">
              Get Started Free
            </Link>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="container">
          <div className="footer-content">
            <p>&copy; 2024 IdeaEvaluator. Built for service business founders.</p>
            <div className="footer-links">
              <a href="#privacy">Privacy</a>
              <a href="#terms">Terms</a>
              <a href="#contact">Contact</a>
            </div>
          </div>
        </div>
      </footer>

      <style jsx>{`
        .landing-page {
          background: #FFF5E6;
          color: #1a1a1a;
        }

        /* Header */
        .landing-header {
          position: sticky;
          top: 0;
          background: white;
          border-bottom: 1px solid #e5e5e5;
          z-index: 100;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
        }

        .header-container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 16px 24px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .logo {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 20px;
          font-weight: 700;
          color: #1a1a1a;
          text-decoration: none;
        }

        .logo-icon {
          font-size: 24px;
        }

        .logo-text {
          background: linear-gradient(135deg, #ff6b35, #ff8c5a);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .nav-links {
          display: flex;
          align-items: center;
          gap: 24px;
        }

        .nav-links a {
          text-decoration: none;
          color: #666;
          font-size: 14px;
          font-weight: 500;
          transition: color 0.2s ease;
        }

        .nav-links a:hover {
          color: #ff6b35;
        }

        .nav-btn {
          padding: 8px 16px;
          border-radius: 6px;
          border: 1px solid #e5e5e5;
          background: white;
          color: #333 !important;
        }

        .nav-btn:hover {
          background: #f5f5f5;
        }

        .nav-signup {
          background: #ff6b35 !important;
          color: white !important;
          border-color: #ff6b35;
        }

        .nav-signup:hover {
          background: #e55a24 !important;
        }

        .nav-logout {
          color: #666 !important;
        }

        /* Hero */
        .hero {
          padding: 80px 24px;
          background: linear-gradient(135deg, #FFF5E6 0%, #fff8f0 100%);
        }

        .hero-container {
          max-width: 1200px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 60px;
          align-items: center;
        }

        .hero h1 {
          font-size: 48px;
          line-height: 1.2;
          margin: 0 0 20px 0;
          font-weight: 700;
        }

        .hero-subtitle {
          font-size: 18px;
          color: #666;
          line-height: 1.6;
          margin: 0 0 32px 0;
        }

        .hero-ctas {
          display: flex;
          gap: 16px;
          align-items: center;
          margin-bottom: 48px;
        }

        .cta-primary {
          padding: 14px 28px;
          background: #ff6b35;
          color: white;
          border: none;
          border-radius: 8px;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .cta-primary:hover {
          background: #e55a24;
          transform: translateY(-2px);
          box-shadow: 0 8px 16px rgba(255, 107, 53, 0.3);
        }

        .cta-secondary {
          color: #ff6b35;
          text-decoration: none;
          font-weight: 600;
          transition: all 0.2s ease;
        }

        .cta-secondary:hover {
          color: #e55a24;
        }

        .hero-stats {
          display: flex;
          gap: 32px;
        }

        .stat {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .stat-number {
          font-size: 28px;
          font-weight: 700;
          color: #ff6b35;
        }

        .stat-label {
          font-size: 13px;
          color: #999;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .hero-illustration {
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .illustration-box {
          width: 100%;
          max-width: 300px;
          aspect-ratio: 1;
          background: white;
          border-radius: 16px;
          padding: 40px;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
          display: flex;
          align-items: flex-end;
          justify-content: center;
        }

        .illustration-content {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: flex-end;
          justify-content: space-around;
          gap: 8px;
        }

        .chart-bars {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: flex-end;
          justify-content: space-around;
          gap: 12px;
        }

        .bar {
          width: 30px;
          background: linear-gradient(180deg, #ff6b35, #ff8c5a);
          border-radius: 4px 4px 0 0;
        }

        /* Form Section */
        .eval-form-section {
          padding: 80px 24px;
          background: white;
        }

        .form-container {
          max-width: 600px;
          margin: 0 auto;
        }

        .eval-form-section h2 {
          font-size: 36px;
          text-align: center;
          margin: 0 0 12px 0;
        }

        .form-subtitle {
          text-align: center;
          color: #666;
          font-size: 16px;
          margin: 0 0 40px 0;
        }

        .form-step {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .form-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .form-group label {
          font-weight: 600;
          font-size: 14px;
          color: #1a1a1a;
        }

        .form-group input,
        .form-group textarea,
        .form-group select {
          padding: 12px;
          border: 1px solid #e5e5e5;
          border-radius: 8px;
          font-size: 14px;
          font-family: inherit;
          transition: all 0.2s ease;
        }

        .form-group input:focus,
        .form-group textarea:focus,
        .form-group select:focus {
          outline: none;
          border-color: #ff6b35;
          box-shadow: 0 0 0 3px rgba(255, 107, 53, 0.1);
        }

        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
        }

        .btn-next,
        .btn-submit,
        .btn-back {
          padding: 12px 24px;
          border: none;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .btn-next,
        .btn-submit {
          background: #ff6b35;
          color: white;
        }

        .btn-next:hover,
        .btn-submit:hover {
          background: #e55a24;
          transform: translateY(-2px);
        }

        .btn-back {
          background: #f5f5f5;
          color: #1a1a1a;
          border: 1px solid #e5e5e5;
        }

        .btn-back:hover {
          background: #e5e5e5;
        }

        .form-buttons {
          display: flex;
          gap: 12px;
        }

        .form-buttons .btn-back,
        .form-buttons .btn-submit {
          flex: 1;
        }

        /* How It Works */
        .how-it-works {
          padding: 80px 24px;
          background: #FFF5E6;
        }

        .container {
          max-width: 1200px;
          margin: 0 auto;
        }

        .how-it-works h2,
        .features h2,
        .sample-results h2,
        .faq h2,
        .cta-footer h2 {
          font-size: 36px;
          text-align: center;
          margin: 0 0 48px 0;
        }

        .steps-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 32px;
        }

        .step-card {
          text-align: center;
          padding: 32px 24px;
          background: white;
          border-radius: 12px;
          border: 1px solid #e5e5e5;
          transition: all 0.2s ease;
        }

        .step-card:hover {
          border-color: #ff6b35;
          transform: translateY(-4px);
          box-shadow: 0 12px 24px rgba(255, 107, 53, 0.15);
        }

        .step-number {
          width: 48px;
          height: 48px;
          background: #ff6b35;
          color: white;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 24px;
          font-weight: 700;
          margin: 0 auto 16px;
        }

        .step-card h3 {
          font-size: 18px;
          margin: 0 0 12px 0;
        }

        .step-card p {
          margin: 0;
          color: #666;
          font-size: 14px;
          line-height: 1.6;
        }

        /* Features */
        .features {
          padding: 80px 24px;
          background: white;
        }

        .features-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 32px;
        }

        .feature-card {
          padding: 32px;
          background: #FFF5E6;
          border-radius: 12px;
          border: 1px solid #e5e5e5;
          transition: all 0.2s ease;
        }

        .feature-card:hover {
          border-color: #ff6b35;
          transform: translateY(-4px);
        }

        .feature-icon {
          font-size: 40px;
          margin-bottom: 16px;
        }

        .feature-card h3 {
          font-size: 18px;
          margin: 0 0 12px 0;
        }

        .feature-card p {
          margin: 0;
          color: #666;
          font-size: 14px;
          line-height: 1.6;
        }

        /* Sample Results */
        .sample-results {
          padding: 80px 24px;
          background: #FFF5E6;
        }

        .sample-subtitle {
          text-align: center;
          color: #666;
          font-size: 16px;
          margin: 0 0 40px 0;
        }

        .result-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
          gap: 24px;
          margin-bottom: 48px;
        }

        .result-card {
          background: white;
          padding: 24px;
          border-radius: 12px;
          border: 1px solid #e5e5e5;
        }

        .result-card h4 {
          font-size: 14px;
          margin: 0 0 16px 0;
          color: #666;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .score-display {
          display: flex;
          align-items: baseline;
          gap: 8px;
          margin-bottom: 12px;
        }

        .score-number {
          font-size: 32px;
          font-weight: 700;
        }

        .score-label {
          font-size: 12px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          color: #666;
        }

        .result-card p {
          margin: 0;
          font-size: 13px;
          color: #666;
          line-height: 1.6;
        }

        .overall-result {
          background: white;
          padding: 40px;
          border-radius: 12px;
          border: 2px solid #ff6b35;
        }

        .overall-result h3 {
          margin: 0 0 24px 0;
          font-size: 18px;
        }

        .overall-score {
          display: flex;
          align-items: center;
          gap: 32px;
        }

        .score-big {
          font-size: 64px;
          font-weight: 700;
          color: #ff6b35;
          min-width: 120px;
          text-align: center;
        }

        .score-verdict {
          font-size: 18px;
          font-weight: 600;
          margin: 0 0 8px 0;
        }

        .score-comment {
          margin: 0;
          color: #666;
          font-size: 14px;
          line-height: 1.6;
        }

        /* FAQ */
        .faq {
          padding: 80px 24px;
          background: white;
        }

        .faq-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 32px;
        }

        .faq-item {
          padding: 24px;
          background: #FFF5E6;
          border-radius: 12px;
          border: 1px solid #e5e5e5;
        }

        .faq-item h4 {
          font-size: 16px;
          margin: 0 0 12px 0;
          color: #1a1a1a;
        }

        .faq-item p {
          margin: 0;
          color: #666;
          font-size: 14px;
          line-height: 1.6;
        }

        /* CTA Footer */
        .cta-footer {
          padding: 80px 24px;
          background: linear-gradient(135deg, #ff6b35, #ff8c5a);
          color: white;
          text-align: center;
        }

        .cta-footer h2 {
          color: white;
          margin: 0 0 12px 0;
        }

        .cta-footer p {
          font-size: 18px;
          margin: 0 0 32px 0;
          opacity: 0.95;
        }

        .cta-button {
          display: inline-block;
          padding: 16px 40px;
          background: white;
          color: #ff6b35;
          text-decoration: none;
          border-radius: 8px;
          font-weight: 700;
          transition: all 0.2s ease;
        }

        .cta-button:hover {
          transform: translateY(-2px);
          box-shadow: 0 12px 24px rgba(0, 0, 0, 0.2);
        }

        /* Footer */
        .footer {
          padding: 32px 24px;
          background: #1a1a1a;
          color: white;
          text-align: center;
          font-size: 13px;
        }

        .footer-content {
          max-width: 1200px;
          margin: 0 auto;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .footer-links {
          display: flex;
          gap: 24px;
        }

        .footer-links a {
          color: #999;
          text-decoration: none;
          transition: color 0.2s ease;
        }

        .footer-links a:hover {
          color: white;
        }

        /* Responsive */
        @media (max-width: 1024px) {
          .hero-container {
            grid-template-columns: 1fr;
            gap: 40px;
          }

          .hero h1 {
            font-size: 36px;
          }

          .hero-illustration {
            max-height: 300px;
          }
        }

        @media (max-width: 640px) {
          .header-container {
            flex-wrap: wrap;
            gap: 16px;
          }

          .nav-links {
            width: 100%;
            justify-content: space-between;
            flex-wrap: wrap;
          }

          .hero {
            padding: 40px 16px;
          }

          .hero h1 {
            font-size: 28px;
          }

          .hero-ctas {
            flex-direction: column;
            width: 100%;
          }

          .cta-primary {
            width: 100%;
          }

          .hero-stats {
            flex-direction: column;
            gap: 16px;
          }

          .eval-form-section,
          .how-it-works,
          .features,
          .sample-results,
          .faq,
          .cta-footer {
            padding: 40px 16px;
          }

          .form-row {
            grid-template-columns: 1fr;
          }

          .overall-score {
            flex-direction: column;
            text-align: center;
          }

          .footer-content {
            flex-direction: column;
            gap: 16px;
          }
        }
      `}</style>
    </div>
  );
}
