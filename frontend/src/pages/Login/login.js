import React, { useState } from 'react';
import { Button, Form, Alert, Modal } from 'react-bootstrap';
import axios from 'axios';
import { Link } from 'react-router-dom';

const Login = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  // Reset password flow
  const [showResetModal, setShowResetModal] = useState(false);
  const [resetUsername, setResetUsername] = useState('');
  const [maskedContact, setMaskedContact] = useState('');
  const [showTokenModal, setShowTokenModal] = useState(false);
  const [resetToken, setResetToken] = useState('');
  const [showNewPasswordModal, setShowNewPasswordModal] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [resetError, setResetError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const response = await axios.post('http://localhost:8080/api/auth/login', {
        username,
        password,
      });

      if (response.status === 200) {
        onLogin(username);
      } else {
        setError('Invalid credentials');
      }
    } catch (err) {
      setError('Failed to login');
    }
  };

  const handleSendToken = async () => {
    setResetError('');
    try {
      const res = await axios.post('http://localhost:8080/api/auth/send-reset-token', {
        username: resetUsername,
      });
      setMaskedContact(res.data); // e.g. 98******89 or try***@gmail.com
      setShowResetModal(false);
      setShowTokenModal(true);
    } catch (err) {
      setResetError(err.response?.data || 'User not found');
    }
  };

  const handleVerifyToken = async () => {
    setResetError('');
    try {
      const res = await axios.post('http://localhost:8080/api/auth/verify-reset-token', {
        username: resetUsername,
        token: resetToken,
      });
      if (res.data === 'valid') {
        setShowTokenModal(false);
        setShowNewPasswordModal(true);
      } else {
        setResetError('Invalid token');
      }
    } catch (err) {
      setResetError('Verification failed');
    }
  };

  const handleResetPassword = async () => {
    setResetError('');
    if (newPassword !== confirmNewPassword) {
      setResetError('Passwords do not match');
      return;
    }

    if (newPassword.length < 6) {
      setResetError('Password must be at least 6 characters long.');
      return;
    }

    try {
      const res = await axios.post('http://localhost:8080/api/auth/reset-password', {
        username: resetUsername,
        token: resetToken,
        newPassword,
      });
      if (res.data === 'Password reset successful') {
        setShowNewPasswordModal(false);
        alert('Password reset! You can now log in.');
      } else {
        setResetError(res.data);
      }
    } catch (err) {
      setResetError('Reset failed');
    }
  };

  return (
    <div className="login-container">
      {error && <Alert variant="danger">{error}</Alert>}

      <Form onSubmit={handleLogin}>
        <Form.Group controlId="formUsername">
          <Form.Label>Username</Form.Label>
          <Form.Control
            type="text"
            placeholder="Enter Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </Form.Group>

        <Form.Group controlId="formPassword">
          <Form.Label>Password</Form.Label>
          <Form.Control
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </Form.Group>

        <Button variant="primary" type="submit" style={{ marginTop: '20px' }}>
          Login
        </Button>
      </Form>

      <div className="mt-3 text-center">
        <Button variant="link" onClick={() => setShowResetModal(true)}>Forgot password?</Button>
        <p className="mt-2">
          Don't have an account? <Link to="/signup">Sign up</Link>
        </p>
      </div>

      {/* Modal 1: Enter Username */}
      <Modal show={showResetModal} onHide={() => setShowResetModal(false)}>
        <Modal.Header closeButton><Modal.Title>Reset Password</Modal.Title></Modal.Header>
        <Modal.Body>
          <Form.Group controlId="resetUsername">
            <Form.Label>Enter your username</Form.Label>
            <Form.Control
              type="text"
              value={resetUsername}
              onChange={(e) => setResetUsername(e.target.value)}
            />
          </Form.Group>
          <Button variant="primary" onClick={handleSendToken}>Send Token</Button>
          {resetError && <Alert variant="danger" className="mt-3">{resetError}</Alert>}
        </Modal.Body>
      </Modal>

      {/* Modal 2: Verify Token */}
      <Modal show={showTokenModal} onHide={() => setShowTokenModal(false)}>
        <Modal.Header closeButton><Modal.Title>Verify Token</Modal.Title></Modal.Header>
        <Modal.Body>
          <p>Token sent to: <strong>{maskedContact}</strong></p>
          <Form.Group controlId="resetToken">
            <Form.Label>Enter token</Form.Label>
            <Form.Control
              type="text"
              value={resetToken}
              onChange={(e) => setResetToken(e.target.value)}
            />
          </Form.Group>
          <Button variant="primary" onClick={handleVerifyToken}>Verify</Button>
          {resetError && <Alert variant="danger" className="mt-3">{resetError}</Alert>}
        </Modal.Body>
      </Modal>

      {/* Modal 3: Reset Password */}
      <Modal show={showNewPasswordModal} onHide={() => setShowNewPasswordModal(false)}>
        <Modal.Header closeButton><Modal.Title>Set New Password</Modal.Title></Modal.Header>
        <Modal.Body>
          <Form.Group controlId="newPassword">
            <Form.Label>New Password</Form.Label>
            <Form.Control
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </Form.Group>
          <Form.Group controlId="confirmNewPassword">
            <Form.Label>Confirm Password</Form.Label>
            <Form.Control
              type="password"
              value={confirmNewPassword}
              onChange={(e) => setConfirmNewPassword(e.target.value)}
            />
          </Form.Group>
          <Button variant="success" onClick={handleResetPassword}>Reset Password</Button>
          {resetError && <Alert variant="danger" className="mt-3">{resetError}</Alert>}
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default Login;