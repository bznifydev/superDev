/**
 * Client Dashboard - New Evaluation Page
 * Form for submitting new SaaS idea for evaluation
 */

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function NewEvaluation() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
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
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/evaluations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        throw new Error('Failed to submit evaluation');
      }

      // Redirect to evaluations page
      router.push('/dashboard/evaluations');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="new-evaluation">
      <div className="eval-header">
        <h1>New Evaluation</h1>
        <p className="eval-subtitle">Submit your SaaS idea for detailed analysis</p>
      </div>

      {error && <div className="error-banner">{error}</div>}

      <div className="eval-form-container">
        <form onSubmit={handleSubmit} className="eval-form">
          {/* Step 1: Idea Details */}
          {step === 1 && (
            <div className="form-step">
              <h2>Tell Us About Your Idea</h2>

              <div className="form-group">
                <label htmlFor="ideaDescription">
                  What's your SaaS or Service idea?
                  <span className="required">*</span>
                </label>
                <textarea
                  id="ideaDescription"
                  name="ideaDescription"
                  value={formData.ideaDescription}
                  onChange={handleInputChange}
                  placeholder="Describe your idea in 2-3 sentences. Example: An AI receptionist that handles customer calls 24/7 for HVAC contractors, scheduling appointments and qualifying leads."
                  rows={5}
                  required
                />
                <p className="form-hint">{formData.ideaDescription.length} characters</p>
              </div>

              <div className="form-group">
                <label htmlFor="targetCustomers">
                  Who are your target customers?
                  <span className="required">*</span>
                </label>
                <textarea
                  id="targetCustomers"
                  name="targetCustomers"
                  value={formData.targetCustomers}
                  onChange={handleInputChange}
                  placeholder="Be specific. Example: Small HVAC contractors in the US with 5-50 employees, located in Midwest and Northeast, doing residential/commercial work."
                  rows={4}
                  required
                />
                <p className="form-hint">Define your Ideal Customer Profile (ICP) clearly</p>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="targetRegion">
                    Target Region
                    <span className="required">*</span>
                  </label>
                  <select
                    id="targetRegion"
                    name="targetRegion"
                    value={formData.targetRegion}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="US">United States</option>
                    <option value="EU">Europe</option>
                    <option value="Both">Both US & EU</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="currentStage">
                    Current Stage
                    <span className="required">*</span>
                  </label>
                  <select
                    id="currentStage"
                    name="currentStage"
                    value={formData.currentStage}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="idea_only">Idea Only</option>
                    <option value="prototype">Prototype</option>
                    <option value="mvp_users">MVP with Users</option>
                    <option value="live_paying">Live with Paying Customers</option>
                  </select>
                </div>
              </div>

              <div className="form-buttons">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="btn-next"
                >
                  Next: Business Model →
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Business Model & Traction */}
          {step === 2 && (
            <div className="form-step">
              <h2>Business Model & Traction</h2>

              <div className="form-group">
                <label htmlFor="businessModel">
                  How will you make money?
                  <span className="required">*</span>
                </label>
                <textarea
                  id="businessModel"
                  name="businessModel"
                  value={formData.businessModel}
                  onChange={handleInputChange}
                  placeholder="Describe your revenue model. Example: $99/month subscription per company, with expansion revenue from additional seats at $29/month each."
                  rows={4}
                  required
                />
                <p className="form-hint">Be specific about pricing and revenue model</p>
              </div>

              <div className="form-group">
                <label htmlFor="existingResults">
                  Any existing traction or validation?
                </label>
                <textarea
                  id="existingResults"
                  name="existingResults"
                  value={formData.existingResults}
                  onChange={handleInputChange}
                  placeholder="Optional: 50 waitlist signups, 5 beta users, $10k MRR, customer interviews, prototype feedback, etc."
                  rows={4}
                />
                <p className="form-hint">This helps us assess product-market fit signals</p>
              </div>

              <div className="form-buttons">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="btn-back"
                >
                  ← Back
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-submit"
                >
                  {loading ? 'Analyzing...' : 'Get Your Evaluation'}
                </button>
              </div>
            </div>
          )}
        </form>
      </div>

      <style jsx>{`
        .new-evaluation {
          padding: 0;
        }

        .eval-header {
          margin-bottom: 32px;
        }

        .eval-header h1 {
          font-size: 32px;
          font-weight: 700;
          margin: 0 0 8px 0;
          color: #1a1a1a;
        }

        .eval-subtitle {
          font-size: 14px;
          color: #666;
          margin: 0;
        }

        .error-banner {
          background: #fee2e2;
          border: 1px solid #fca5a5;
          color: #991b1b;
          padding: 12px 16px;
          border-radius: 8px;
          margin-bottom: 24px;
          font-size: 14px;
        }

        .eval-form-container {
          background: white;
          border-radius: 12px;
          border: 1px solid #e5e5e5;
          padding: 40px;
          max-width: 700px;
        }

        .eval-form {
          width: 100%;
        }

        .form-step {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .form-step h2 {
          font-size: 24px;
          font-weight: 600;
          margin: 0 0 8px 0;
          color: #1a1a1a;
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
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .required {
          color: #ef4444;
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

        .form-group textarea {
          resize: vertical;
          min-height: 100px;
        }

        .form-group input:focus,
        .form-group textarea:focus,
        .form-group select:focus {
          outline: none;
          border-color: #ff6b35;
          box-shadow: 0 0 0 3px rgba(255, 107, 53, 0.1);
        }

        .form-hint {
          font-size: 12px;
          color: #999;
          margin: 0;
          font-style: italic;
        }

        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
        }

        .form-buttons {
          display: flex;
          gap: 12px;
          justify-content: flex-end;
          padding-top: 16px;
          border-top: 1px solid #e5e5e5;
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

        .btn-next:hover:not(:disabled),
        .btn-submit:hover:not(:disabled) {
          background: #e55a24;
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(255, 107, 53, 0.3);
        }

        .btn-next:disabled,
        .btn-submit:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .btn-back {
          background: #f5f5f5;
          color: #1a1a1a;
          border: 1px solid #e5e5e5;
        }

        .btn-back:hover {
          background: #e5e5e5;
        }

        @media (max-width: 768px) {
          .eval-form-container {
            padding: 24px;
          }

          .form-row {
            grid-template-columns: 1fr;
          }

          .form-buttons {
            flex-direction: column-reverse;
          }

          .btn-next,
          .btn-submit,
          .btn-back {
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
}
