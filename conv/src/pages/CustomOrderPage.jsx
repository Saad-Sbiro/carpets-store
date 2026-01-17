import React, { useState } from 'react';
import { useNotification } from '../context/NotificationContext';
import './Pages.css';

const CustomOrderPage = () => {
  const { addNotification } = useNotification();
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    width: '',
    length: '',
    material: '',
    colors: '',
    description: '',
    budgetMin: '',
    budgetMax: '',
    deadline: '',
    notes: ''
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Simulate API call
    setTimeout(() => {
      setIsSubmitting(false);
      addNotification('Your custom order request has been submitted successfully!', 'success');
      // Reset form
      setFormData({
        fullName: '',
        email: '',
        phone: '',
        width: '',
        length: '',
        material: '',
        colors: '',
        description: '',
        budgetMin: '',
        budgetMax: '',
        deadline: '',
        notes: ''
      });
    }, 1500);
  };

  return (
    <div className="custom-order-page container">
      <div className="page-header-minimal">
        <h1>Order a Custom Carpet</h1>
        <p className="lead">Design your perfect bespoke Moroccan rug.</p>
      </div>

      <div className="co-grid">
        <div className="co-main">
          <form className="co-form-card" onSubmit={handleSubmit}>
            <h2 className="form-section-title">Your Details</h2>
            <div className="form-row">
              <div className="form-group">
                <label>Full Name *</label>
                <input 
                  type="text" 
                  name="fullName" 
                  className="form-control" 
                  required 
                  value={formData.fullName}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group">
                <label>Email *</label>
                <input 
                  type="email" 
                  name="email" 
                  className="form-control" 
                  required 
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Phone</label>
                <input 
                  type="tel" 
                  name="phone" 
                  className="form-control" 
                  value={formData.phone}
                  onChange={handleChange}
                />
              </div>
            </div>

            <h2 className="form-section-title">Carpet Specifications</h2>
            <div className="form-row">
              <div className="form-group">
                <label>Width (cm)</label>
                <input 
                  type="number" 
                  name="width" 
                  className="form-control" 
                  placeholder="e.g. 200"
                  value={formData.width}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group">
                <label>Length (cm)</label>
                <input 
                  type="number" 
                  name="length" 
                  className="form-control" 
                  placeholder="e.g. 300"
                  value={formData.length}
                  onChange={handleChange}
                />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Material Preference</label>
                <input 
                  type="text" 
                  name="material" 
                  className="form-control" 
                  placeholder="e.g. Wool, Cotton" 
                  value={formData.material}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group">
                <label>Preferred Colors</label>
                <input 
                  type="text" 
                  name="colors" 
                  className="form-control" 
                  placeholder="e.g. Ivory, Red, Blue" 
                  value={formData.colors}
                  onChange={handleChange}
                />
              </div>
            </div>
            <div className="form-group mb-4">
              <label>Pattern / Design Description</label>
              <textarea 
                name="description" 
                className="form-control" 
                rows="4" 
                placeholder="Describe the motifs, style, and inspiration..."
                value={formData.description}
                onChange={handleChange}
              ></textarea>
            </div>

            <h2 className="form-section-title">Budget & Timeline</h2>
            <div className="form-row">
              <div className="form-group">
                <label>Budget Range (Min)</label>
                <input 
                  type="number" 
                  name="budgetMin" 
                  className="form-control" 
                  placeholder="MAD" 
                  value={formData.budgetMin}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group">
                <label>Budget Range (Max)</label>
                <input 
                  type="number" 
                  name="budgetMax" 
                  className="form-control" 
                  placeholder="MAD" 
                  value={formData.budgetMax}
                  onChange={handleChange}
                />
              </div>
            </div>
            <div className="form-group mb-4">
              <label>Desired Deadline</label>
              <input 
                type="date" 
                name="deadline" 
                className="form-control" 
                value={formData.deadline}
                onChange={handleChange}
              />
            </div>

            <div className="form-group mb-4">
              <label>Additional Notes</label>
              <textarea 
                name="notes" 
                className="form-control" 
                rows="3" 
                placeholder="Any other preferences or requirements..."
                value={formData.notes}
                onChange={handleChange}
              ></textarea>
            </div>

            <button type="submit" className="btn btn-primary btn-lg w-100" disabled={isSubmitting}>
              {isSubmitting ? 'Submitting...' : 'Submit Request'}
            </button>
          </form>
        </div>

        <aside className="co-sidebar">
          <div className="co-sidebar-card">
            <h3>How it works</h3>
            <ol className="pl-4 mt-3 mb-4">
              <li className="mb-2">Tell us your size, style, and budget.</li>
              <li className="mb-2">We review and send you a quote and timeline.</li>
              <li className="mb-2">Our artisans handcraft your carpet.</li>
              <li className="mb-2">We ship it to your address worldwide.</li>
            </ol>
            <p className="text-muted text-sm"> Average production takes 3-6 weeks depending on complexity and size.</p>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default CustomOrderPage;
