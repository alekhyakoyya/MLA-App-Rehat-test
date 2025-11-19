import React, { useState } from 'react';
import { Button, Form } from 'react-bootstrap';
import { trackExercise } from '../../api';
import 'bootstrap/dist/css/bootstrap.min.css';
import IconButton from '@material-ui/core/IconButton';
import DirectionsRunIcon from '@material-ui/icons/DirectionsRun';
import BikeIcon from '@material-ui/icons/DirectionsBike';
import PoolIcon from '@material-ui/icons/Pool';
import FitnessCenterIcon from '@material-ui/icons/FitnessCenter';
import OtherIcon from '@material-ui/icons/HelpOutline';
import confetti from 'canvas-confetti';
import './trackExercise.css';
import 'react-datepicker/dist/react-datepicker.css';
import { useEffect } from 'react';
 
const TrackExercise = ({ currentUser }) => {
  const [state, setState] = useState({
    exerciseType: 'Running',
    exerciseType: '',
    customExercise: '',  // Team2AV1
    description: '',
    duration: 0,
    intensity: 'Moderate',
    date: new Date(),
  });
  const [message, setMessage] = useState('');
  // Team2AV1 - living tracking code changes 
  const [isTracking, setIsTracking] = useState(false);   // Start/Stop state
  const [startTime, setStartTime] = useState(null);      // Timestamp when activity starts
  const [liveDuration, setLiveDuration] = useState(0);   // Duration in minutes
  const [steps, setSteps] = useState(0);                // Optional: steps counter
  const [distance, setDistance] = useState(0);          // Optional: distance in km
  //*
  const today = new Date();
  const twoDaysBack = new Date();
  twoDaysBack.setDate(today.getDate() - 2);
    useEffect(() => {
    let interval;
    if (isTracking && startTime) {
      interval = setInterval(() => {
        const diffMs = Date.now() - startTime;
        setLiveDuration(Math.floor(diffMs / 60000)); // duration in minutes

        // Optional: simulate steps and distance
        setSteps(prev => prev + Math.floor(Math.random() * 5));
        setDistance(prev => +(prev + Math.random() * 0.01).toFixed(2));
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isTracking, startTime]);
  const onSubmit = async (e) => {
    e.preventDefault();
    // Date validation starts - Team2AV1 ##
    if (!state.date || isNaN(state.date.getTime())) {
    setMessage('Please select a valid date.');
    return;
    }
    if (state.date > today) {
    setMessage('Date cannot be in the future.');
    return;
    }
    if (state.date < twoDaysBack) {
    setMessage('You can only log exercises for the last 2 days.');
    return;
    }
    // Date validation ends - Team2AV1 ##
    const dataToSubmit = {
      username: currentUser,
      ...state,
      duration: isTracking ? liveDuration : state.duration,
      steps,
      distance,
    };

    try {
      const response = await trackExercise(dataToSubmit);
      console.log(response.data);
      // RESET LIVE TRACKING HERE
      setIsTracking(false);  // stop tracking
      setStartTime(null);    // reset start time
      setLiveDuration(0);    // reset duration
      setSteps(0);           // reset steps
      setDistance(0);        // reset distance
      // Reset form fields
      setState({
        exerciseType: '',
        description: '',
        duration: 0,
        intensity: '', // ✅ new field
        date: new Date(),
      });

      setMessage('✨ Victory logged! Keep the momentum alive. ✨');

      // 🎉 Trigger confetti burst
      confetti({
        particleCount: 120,
        spread: 90,
        origin: { y: 0.6 },
        colors: ['#a47c48', '#d9b88c', '#f2e3ca'],
      });

      setTimeout(() => setMessage(''), 3000);

    } catch (error) {
      console.error('There was an error logging your activity!', error);
    }
  };

  return (
    <div>
      <h3>Track exercise</h3>
        {/* START/STOP BUTTON GOES HERE */}
    <div style={{ textAlign: 'center', marginBottom: '20px' }}>
      <Button
        variant={isTracking ? "danger" : "success"}
        onClick={() => {
          if (!state.exerciseType) {
            alert("Please select an activity first!");
            return;
          }
          if (isTracking) {
            setState(prev => ({ ...prev, duration: liveDuration }));
            setIsTracking(false);  // stop tracking
            setStartTime(null);    // reset start time
          } else {
            setIsTracking(true);   // start tracking
            setStartTime(Date.now()); // store start time
            setSteps(0);           // reset steps
            setDistance(0);        // reset distance
            setLiveDuration(0);    // reset duration
          }
        }}
      >
        {isTracking ? "Stop" : "Start"}
      </Button>
      {/* Display live duration and stats while tracking */}
      {isTracking && (
        <div style={{ marginTop: '10px' }}>
          <p>Duration: {liveDuration} min</p>
          <p>Steps: {steps} | Distance: {distance} km</p>
        </div>
      )}
    </div>
    {/* END OF START/STOP BUTTON */}
      <Form onSubmit={onSubmit} style={{ maxWidth: '400px', margin: 'auto' }}>
        <Form.Group controlId="formDate" className="form-margin">
          <Form.Label>Date:</Form.Label>
          <Form.Control
            type="date"
            value={state.date.toISOString().split('T')[0]}
            onChange={(e) => setState({ ...state, date: new Date(e.target.value) })}
          <DatePicker
            selected={state.date}
            onChange={(date) => setState({ ...state, date })}
            dateFormat="yyyy/MM/dd"
            maxDate={today}  // cannot pick future      
            minDate={twoDaysBack} // cannot pick older than 2 days  //## Team2AV1
          />
        </Form.Group>
         {/*  <div style={{ marginBottom: '20px' }}>
          <IconButton color={state.exerciseType === 'Running' ? "primary" : "default"} onClick={() => setState({ ...state, exerciseType: 'Running' })}>
            <DirectionsRunIcon fontSize="large" />
          </IconButton>
          <IconButton color={state.exerciseType === 'Cycling' ? "primary" : "default"} onClick={() => setState({ ...state, exerciseType: 'Cycling' })}>
            <BikeIcon fontSize="large" />
          </IconButton>
          <IconButton color={state.exerciseType === 'Swimming' ? "primary" : "default"} onClick={() => setState({ ...state, exerciseType: 'Swimming' })}>
            <PoolIcon fontSize="large" />
          </IconButton>
          <IconButton color={state.exerciseType === 'Gym' ? "primary" : "default"} onClick={() => setState({ ...state, exerciseType: 'Gym' })}>
            <FitnessCenterIcon fontSize="large" />
          </IconButton>
          <IconButton color={state.exerciseType === 'Other' ? "primary" : "default"} onClick={() => setState({ ...state, exerciseType: 'Other' })}>
            <OtherIcon fontSize="large" />
          </IconButton>
        </div> 
      */}
        <div style={{ marginBottom: '20px' }}>
          {[
            { name: 'Running', icon: <DirectionsRunIcon fontSize="large" /> },
            { name: 'Cycling', icon: <BikeIcon fontSize="large" /> },
            { name: 'Swimming', icon: <PoolIcon fontSize="large" /> },
            { name: 'Gym', icon: <FitnessCenterIcon fontSize="large" /> },
            { name: 'Other', icon: <OtherIcon fontSize="large" /> }
          ].map((act) => (
            <IconButton
              key={act.name}
              color={state.exerciseType === act.name ? "primary" : "default"}
              onClick={() => !isTracking && setState({ ...state, exerciseType: act.name })}
              disabled={isTracking}
            >
              {act.icon}
            </IconButton>
          ))}
        </div>
        <Form.Group controlId="description" style={{ marginBottom: '20px' }}>
          <Form.Label>Description:</Form.Label>
          <Form.Control
            as="textarea"
            rows={3}
            required
            value={state.description}
            onChange={(e) => setState({ ...state, description: e.target.value })}
          />
        </Form.Group>
        <Form.Group controlId="intensity" className="form-margin">
          <Form.Label>Intensity:</Form.Label>
          <div className="intensity-options">
            {['Low', 'Moderate', 'High'].map((level) => (
              <Button
                key={level}
                variant={state.intensity === level ? 'warning' : 'outline-secondary'}
                className={`intensity-btn ${state.intensity === level ? 'selected-intensity' : ''}`}
                onClick={() => setState({ ...state, intensity: level })}
              >
                {level === 'Low' && '🌿 Low'}
                {level === 'Moderate' && '🔥 Moderate'}
                {level === 'High' && '⚡ High'}
              </Button>
            ))}
          </div>
        </Form.Group>
        <Form.Group controlId="duration" style={{ marginBottom: '40px' }}>
        <Form.Label>Duration (in minutes):</Form.Label>
        <Form.Control
            type="number"
            required
            min={1}
            max={1440}
            value={isTracking ? liveDuration : state.duration}  // use liveDuration while tracking
            onChange={(e) => {
              if (!isTracking) {  // only allow manual input when not tracking
                setState({ ...state, duration: e.target.value });
              }
            }}
            disabled={isTracking}  // disable input during tracking
          />
          {isTracking && <small style={{ color: 'gray' }}>Tracking in progress. Duration updates automatically.</small>}
        </Form.Group>
        <Button variant="success" type="submit">
          Save activity
        </Button>
      </Form>
      {message && <p className="successCelebration">{message}</p>}
    </div>
  );
};

export default TrackExercise;
