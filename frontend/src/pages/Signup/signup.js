import React, { useState, useEffect } from 'react';
import { Button, Form, Alert } from 'react-bootstrap';
import axios from 'axios';
import { Link } from 'react-router-dom';

const Signup = ({ onSignup }) => {
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    confirmPassword: '',
    email: '',
    mobile: '',
    fullName: '',
    birthdate: '',
    gender: '',
    height: '',
    weight: '',
    units: 'metric'
  });

  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');

  // 🔍 Validation rules
  useEffect(() => {
    const newErrors = {};

    if (!formData.username.trim()) {
      newErrors.username = 'Username is required';
    }

    if (formData.email && !/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Invalid email format';
    }

    if (formData.mobile && !/^\d{10}$/.test(formData.mobile)) {
      newErrors.mobile = 'Mobile number must be 10 digits';
    }

    if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (formData.confirmPassword && formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    if (formData.height && formData.height <= 0) {
      newErrors.height = 'Height must be a positive number';
    }

    if (formData.weight && formData.weight <= 0) {
      newErrors.weight = 'Weight must be a positive number';
    }

    setErrors(newErrors);
  }, [formData]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({ ...prevData, [name]: value }));
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setSubmitError('');

    // Final validation: email OR mobile required
    if (!formData.email && !formData.mobile) {
      setSubmitError('Please provide either Email or Mobile number.');
      return;
    }

    if (Object.keys(errors).length > 0) {
      setSubmitError('Please fix the highlighted errors before submitting.');
      return;
    }

    try {
      const response = await axios.post('http://localhost:8080/api/auth/signup', formData);

      if (response.data === 'User registered successfully!') {
        console.log('User registered successfully');
        onSignup(formData.username);
      } else {
        setSubmitError(response.data);
      }
    } catch (error) {
      console.error('Error during registration', error);
      setSubmitError(error.response?.data || 'An error occurred during registration. Please try again.');
    }
  };

  return (
    <div className="signupContainer">
      {submitError && <Alert variant="danger">{submitError}</Alert>}

      <Form onSubmit={handleSignup}>
        <Form.Group controlId="formBasicUsername">
          <Form.Label>Username</Form.Label>
          <Form.Control
            type="text"
            placeholder="Enter username"
            name="username"
            value={formData.username}
            onChange={handleInputChange}
            isInvalid={!!errors.username}
          />
          <Form.Control.Feedback type="invalid">{errors.username}</Form.Control.Feedback>
        </Form.Group>

        <Form.Group controlId="formBasicEmail">
          <Form.Label>Email</Form.Label>
          <Form.Control
            type="email"
            placeholder="Enter email"
            name="email"
            value={formData.email}
            onChange={handleInputChange}
            isInvalid={!!errors.email}
          />
          <Form.Control.Feedback type="invalid">{errors.email}</Form.Control.Feedback>
        </Form.Group>

        <Form.Group controlId="formBasicMobile">
          <Form.Label>Mobile Number</Form.Label>
          <Form.Control
            type="tel"
            placeholder="Enter mobile number"
            name="mobile"
            value={formData.mobile}
            onChange={handleInputChange}
            isInvalid={!!errors.mobile}
          />
          <Form.Control.Feedback type="invalid">{errors.mobile}</Form.Control.Feedback>
        </Form.Group>

        <Form.Group controlId="formBasicPassword">
          <Form.Label>Password</Form.Label>
          <Form.Control
            type="password"
            placeholder="Password"
            name="password"
            value={formData.password}
            onChange={handleInputChange}
            isInvalid={!!errors.password}
          />
          <Form.Control.Feedback type="invalid">{errors.password}</Form.Control.Feedback>
        </Form.Group>

        <Form.Group controlId="formBasicConfirmPassword">
          <Form.Label>Confirm Password</Form.Label>
          <Form.Control
            type="password"
            placeholder="Confirm Password"
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleInputChange}
            isInvalid={!!errors.confirmPassword}
          />
          <Form.Control.Feedback type="invalid">{errors.confirmPassword}</Form.Control.Feedback>
        </Form.Group>

        <Form.Group controlId="formFullName">
          <Form.Label>Full Name</Form.Label>
          <Form.Control
            type="text"
            placeholder="Enter full name"
            name="fullName"
            value={formData.fullName}
            onChange={handleInputChange}
          />
        </Form.Group>

        <Form.Group controlId="formBirthdate">
          <Form.Label>Birthdate</Form.Label>
          <Form.Control
            type="date"
            name="birthdate"
            value={formData.birthdate}
            onChange={handleInputChange}
          />
        </Form.Group>

        <Form.Group controlId="formGender">
          <Form.Label>Gender Identity</Form.Label>
          <Form.Select
            name="gender"
            value={formData.gender}
            onChange={handleInputChange}
          >
            <option value="">Select...</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="nonbinary">Non-binary</option>
            <option value="preferNot">Prefer not to say</option>
            <option value="custom">Custom</option>
          </Form.Select>
        </Form.Group>

        <Form.Group controlId="formHeight">
          <Form.Label>Height (cm)</Form.Label>
          <Form.Control
            type="number"
            placeholder="Enter height"
            name="height"
            value={formData.height}
            onChange={handleInputChange}
            isInvalid={!!errors.height}
          />
          <Form.Control.Feedback type="invalid">{errors.height}</Form.Control.Feedback>
        </Form.Group>

        <Form.Group controlId="formWeight">
          <Form.Label>Weight (kg)</Form.Label>
          <Form.Control
            type="number"
            placeholder="Enter weight"
            name="weight"
            value={formData.weight}
            onChange={handleInputChange}
            isInvalid={!!errors.weight}
          />
          <Form.Control.Feedback type="invalid">{errors.weight}</Form.Control.Feedback>
        </Form.Group>

        <Form.Group controlId="formUnits">
          <Form.Label>Preferred Units</Form.Label>
          <Form.Select
            name="units"
            value={formData.units}
            onChange={handleInputChange}
          >
            <option value="metric">Metric (cm/kg)</option>
            <option value="imperial">Imperial (ft/lbs)</option>
          </Form.Select>
        </Form.Group>

        <Button variant="primary" type="submit" style={{ marginTop: '20px' }}>
          Signup
        </Button>
      </Form>

      <p className="mt-3">
        Already have an account? <Link to="/login">Login</Link>
      </p>
    </div>
  );
};

export default Signup;