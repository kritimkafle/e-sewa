import { useState } from 'react';
import { Routes, Route, useSearchParams } from 'react-router-dom';
import axios from 'axios';

interface PaymentResponse {
  formData: {
    amount: number;
    tax_amount: number;
    total_amount: number;
    transaction_uuid: string;
    product_code: string;
    product_service_charge: number;
    product_delivery_charge: number;
    success_url: string;
    failure_url: string;
    signed_field_names: string;
    signature: string;
  };
  eSewaUrl: string;
  error?: string;
}

const Home = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handlePayment = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await axios.post<PaymentResponse>('/api/payment/initiate', {
        productId: 'prod123',
        amount: 1000,
      });

      const { formData, eSewaUrl } = response.data;

      const form = document.createElement('form');
      form.method = 'POST';
      form.action = eSewaUrl;

      Object.entries(formData).forEach(([key, value]) => {
        const input = document.createElement('input');
        input.type = 'hidden';
        input.name = key;
        input.value = value.toString();
        form.appendChild(input);
      });

      document.body.appendChild(form);
      form.submit();
    } catch (err) {
      setError('Failed to initiate payment');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1>Product Purchase</h1>
      <p>Price: NPR 1000</p>
      <button onClick={handlePayment} disabled={loading}>
        {loading ? 'Processing...' : 'Buy with eSewa'}
      </button>
      {error && <p>{error}</p>}
    </div>
  );
};

const SuccessPage = () => {
  return (
    <div>
      <h1>Payment Successful</h1>
      <p>Thank you for your purchase!</p>
    </div>
  );
};

const FailurePage = () => {
  const [searchParams] = useSearchParams();
  const error = searchParams.get('error');

  return (
    <div>
      <h1>Payment Failed</h1>
      <p>{error || 'An error occurred during payment.'}</p>
    </div>
  );
};

const App = () => {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/success" element={<SuccessPage />} />
      <Route path="/failure" element={<FailurePage />} />
    </Routes>
  );
};

export default App;