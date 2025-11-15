import React, { useState } from 'react';
import { Form, Button, Alert, Container } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import axios from 'axios';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');

    try {
      // We'll need to create this backend endpoint next
      await axios.post('http://localhost:8080/api/auth/forgot-password', { email });
      setMessage('If an account with that email exists, a password reset link has been sent.');
    } catch (err) {
      // For security, we show a generic message even if the API call fails.
      // This prevents attackers from guessing which emails are registered.
      setMessage('If an account with that email exists, a password reset link has been sent.');
      console.error('Forgot Password error:', err);
    }
  };

  return (
    <Container className="d-flex align-items-center justify-content-center" style={{ minHeight: "80vh" }}>
      <div className="w-100" style={{ maxWidth: "400px" }}>
        <h2 className="text-center mb-4">Reset Password</h2>
        {message && <Alert variant="success">{message}</Alert>}
        {error && <Alert variant="danger">{error}</Alert>}
        <Form onSubmit={handleSubmit}>
          <Form.Group id="email">
            <Form.Label>Email or Mobile Number</Form.Label>
            <Form.Control
              type="email" // Using type="email" provides some basic validation
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </Form.Group>
          <Button disabled={message} className="w-100 mt-3" type="submit">
            Send Reset Link
          </Button>
        </Form>
        <div className="w-100 text-center mt-3">
          <Link to="/login">Back to Login</Link>
        </div>
      </div>
    </Container>
  );
};

export default ForgotPassword;