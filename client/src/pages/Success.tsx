import React from 'react';
import { useSearchParams } from 'react-router-dom';

const Success: React.FC = () => {
  const [params] = useSearchParams();
  const uuid = params.get('transaction_uuid');
  return (
    <div>
      <h2>Payment Successful!</h2>
      <p>Transaction ID: {uuid}</p>
    </div>
  );
};

export default Success;
