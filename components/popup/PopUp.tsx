/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState, FormEvent } from 'react';
import './PopUp.css';

interface LoginProps {
  onLogin: (personnelId: string) => boolean;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [personnelId, setPersonnelId] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!personnelId.trim()) {
      setError('Personnel ID cannot be empty.');
      return;
    }
    const success = onLogin(personnelId);
    if (!success) {
      setError('Invalid Personnel ID. Please try again.');
    } else {
      setError('');
    }
  };

  return (
    <div className="popup-overlay">
      <form className="popup-content" onSubmit={handleSubmit}>
        <h2>GCCT Login</h2>
        <p>
          Enter your Personnel ID to begin your personalized deployment simulation for Simhastha 2028.
        </p>
        <div className="login-form-group">
          <label htmlFor="personnelId">Personnel ID</label>
          <input
            type="text"
            id="personnelId"
            value={personnelId}
            onChange={(e) => {
              setPersonnelId(e.target.value);
              if (error) setError('');
            }}
            placeholder="e.g., UP-1234"
            autoFocus
          />
          {error && <p className="login-error">{error}</p>}
        </div>
        <button type="submit">Initiate Simulation</button>
      </form>
    </div>
  );
};

export default Login;
