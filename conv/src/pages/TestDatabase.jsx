import React, { useState, useEffect } from 'react';
import './TestDatabase.css';

const TestDatabase = () => {
  const [testResults, setTestResults] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    testDatabase();
  }, []);

  const testDatabase = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch('/test-api.php');
      const data = await response.json();
      setTestResults(data);
    } catch (err) {
      setError('Failed to connect to API: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="test-container">
        <h1>🔍 Database Test - React Project</h1>
        <div className="loading">Loading...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="test-container">
        <h1>🔍 Database Test - React Project</h1>
        <div className="error-box">❌ {error}</div>
        <button onClick={testDatabase} className="btn-retry">Retry</button>
      </div>
    );
  }

  return (
    <div className="test-container">
      <h1>🔍 Database Test - React Project</h1>
      
      <div className="test-info">
        <p><strong>Testing API:</strong> /test-api.php</p>
        <p><strong>Database:</strong> moroccan_carpets</p>
        <button onClick={testDatabase} className="btn-retry">Refresh</button>
      </div>

      <h2>Test Results</h2>
      <div className="tests-grid">
        {testResults?.tests?.map((test, index) => (
          <div key={index} className={`test-card test-${test.status}`}>
            <div className="test-icon">
              {test.status === 'passed' && '✅'}
              {test.status === 'failed' && '❌'}
              {test.status === 'warning' && '⚠️'}
            </div>
            <div className="test-content">
              <h3>{test.name}</h3>
              <p>{test.message}</p>
            </div>
          </div>
        ))}
      </div>

      {testResults?.success && testResults?.data?.products && (
        <>
          <h2>Products ({testResults.data.total_count} total)</h2>
          {testResults.data.products.length > 0 ? (
            <div className="products-table">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Image</th>
                    <th>Name</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {testResults.data.products.map(product => (
                    <tr key={product.product_id}>
                      <td>{product.product_id}</td>
                      <td>
                        {product.image_url ? (
                          <img src={product.image_url} alt={product.product_name} />
                        ) : (
                          <span className="no-image">No image</span>
                        )}
                      </td>
                      <td>{product.product_name}</td>
                      <td>{product.category_name || 'N/A'}</td>
                      <td>{parseFloat(product.price).toFixed(2)} MAD</td>
                      <td>{product.stock_quantity}</td>
                      <td>
                        <span className={`badge ${product.is_active ? 'badge-success' : 'badge-danger'}`}>
                          {product.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="error-box">No products found in database</div>
          )}
        </>
      )}

      <div className="next-steps">
        <h3>Next Steps:</h3>
        <ul>
          <li>If tests fail, check XAMPP MySQL is running</li>
          <li>Ensure database 'moroccan_carpets' exists</li>
          <li>Import database.sql if tables are missing</li>
          <li>Add products if none exist</li>
          <li>Check old project test: <a href="http://localhost/local_carpets/test-database.php" target="_blank">test-database.php</a></li>
        </ul>
      </div>
    </div>
  );
};

export default TestDatabase;
