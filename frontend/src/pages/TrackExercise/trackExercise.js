import React, { useState, useEffect } from 'react';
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

const TrackExercise = ({ currentUser }) => {
  const [state, setState] = useState({
    exerciseType: '',
    customExercise: '',
    description: '',
    duration: 0,
    intensity: '',
    date: new Date(),
  });

  const [message, setMessage] = useState('');
  const [isTracking, setIsTracking] = useState(false);
  const [startTime, setStartTime] = useState(null);
  const [liveDuration, setLiveDuration] = useState(0);
  const [steps, setSteps] = useState(0);
  const [distance, setDistance] = useState(0);
  const [caloriesBurned, setCaloriesBurned] = useState(0);

  const caloriesPerMinute = { Low: 4, Moderate: 8, High: 12 };

  const getLocalDateString = (date) => {
    const d = new Date(date);
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const year = d.getFullYear();
    return `${year}-${month}-${day}`;
  };

  // Today and two days back
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const twoDaysBack = new Date(today);
  twoDaysBack.setDate(today.getDate() - 2);

  const selectedDate = new Date(state.date);
  selectedDate.setHours(0, 0, 0, 0);

  // Disable Start/Stop button after stop if duration >= 1
const isTrackingDisabled =
  selectedDate.getTime() !== today.getTime() || // past/future dates
  (!isTracking && liveDuration >= 1);          // current date, stopped, duration >=1

// Lock exercise selection
const isExerciseLocked = (actName) =>
  (isTracking && state.exerciseType !== actName) || // tracking: only selected enabled
  (!isTracking && selectedDate.getTime() === today.getTime() && liveDuration >= 1 && state.exerciseType !== actName); // stopped: only selected enabled

// Lock intensity selection
const isIntensityLocked =
  isTracking || // tracking: all locked except selected
  (!isTracking && selectedDate.getTime() === today.getTime() && liveDuration >= 1); // stopped: only selected enabled

// Lock manual duration input
const isDurationLocked =
  isTracking || (!isTracking && selectedDate.getTime() === today.getTime() && liveDuration >= 1);

  const formatHHMMSS = (totalMinutes) => {
  const totalSeconds = totalMinutes * 60;
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const pad = (num) => String(num).padStart(2, '0');
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  };
  const [liveDurationHHMMSS, setLiveDurationHHMMSS] = useState("00:00:00");

  useEffect(() => {
  let interval;
  if (isTracking && startTime && selectedDate.getTime() === today.getTime()) {
    interval = setInterval(() => {
      const diffMs = Date.now() - startTime;
      const durationMinutes = Math.floor(diffMs / 60000);

      // Update live duration in minutes
      setLiveDuration(durationMinutes);

      // Update live duration display in HH:MM:SS
      const durationSeconds = Math.floor(diffMs / 1000);
      const hours = Math.floor(durationSeconds / 3600);
      const minutes = Math.floor((durationSeconds % 3600) / 60);
      const seconds = durationSeconds % 60;
      const pad = (num) => String(num).padStart(2, '0');
      setLiveDurationHHMMSS(`${pad(hours)}:${pad(minutes)}:${pad(seconds)}`);

      // Update manual duration automatically if >= 1 min
      if (durationMinutes >= 1) {
        setState((prev) => ({ ...prev, duration: durationMinutes }));
      }

      // Other existing updates
      setSteps((prev) => prev + Math.floor(Math.random() * 5));
      setDistance((prev) => +(prev + Math.random() * 0.01).toFixed(2));
      if (state.intensity) {
        setCaloriesBurned(caloriesPerMinute[state.intensity] * durationMinutes);
      }
    }, 1000);
  } else {
    clearInterval(interval);
  }
  return () => clearInterval(interval);
}, [isTracking, startTime, state.intensity, selectedDate]);


  const onSubmit = async (e) => {
    e.preventDefault();

    if (!state.exerciseType) {
      setMessage('Please select an exercise type before saving.');
      return;
    }
    if (!state.intensity) {
      setMessage('Please select an intensity.');
      return;
    }
    if (!state.date || isNaN(state.date.getTime())) {
      setMessage('Please select a valid date.');
      return;
    }
    if (selectedDate > today) {
      setMessage('Date cannot be in the future.');
      return;
    }
    if (selectedDate < twoDaysBack) {
      setMessage('You can only log exercises for the last 2 days.');
      return;
    }

    const actualDuration = isTracking ? liveDuration : state.duration;
    if (actualDuration < 1) {
      setMessage('⚠️ Cannot save activity with 0 minutes duration.');
      return;
    }
    const caloriesBurned = state.intensity
      ? caloriesPerMinute[state.intensity] * actualDuration
      : 0;

    const dataToSubmit = {
      username: currentUser,
      ...state,
      duration: actualDuration,
      steps,
      distance,
      caloriesBurned,
    };

    try {
      const response = await trackExercise(dataToSubmit);
      console.log(response.data);

      // Reset after save
      setIsTracking(false);
      setStartTime(null);
      setLiveDuration(0);
      setSteps(0);
      setDistance(0);
      setCaloriesBurned(0);
      setState({
        exerciseType: '',
        description: '',
        duration: 0,
        intensity: '',
        date: new Date(),
      });

      setMessage('✨ Victory logged! Keep the momentum alive. ✨');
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

  const exercises = [
    { name: 'Running', icon: <DirectionsRunIcon fontSize="large" /> },
    { name: 'Cycling', icon: <BikeIcon fontSize="large" /> },
    { name: 'Swimming', icon: <PoolIcon fontSize="large" /> },
    { name: 'Gym', icon: <FitnessCenterIcon fontSize="large" /> },
    { name: 'Other', icon: <OtherIcon fontSize="large" /> },
  ];

  return (
    <div>
      <h3>Track exercise</h3>
      <Form onSubmit={onSubmit} style={{ maxWidth: '400px', margin: 'auto' }}>
        <Form.Group controlId="formDate" className="form-margin">
          <Form.Label>Date:</Form.Label>
          <Form.Control
            type="date"
            value={getLocalDateString(state.date)}
            min={getLocalDateString(twoDaysBack)}
            max={getLocalDateString(today)}
            onChange={(e) => {
              const [year, month, day] = e.target.value.split('-');
              setState({ ...state, date: new Date(year, month - 1, day) });
            }}
          />
        </Form.Group>

        <div style={{ marginBottom: '20px' }}>
          {exercises.map((act) => {
            return (
              <IconButton
                key={act.name}
                color={state.exerciseType === act.name ? 'primary' : 'default'}
                onClick={() => !isExerciseLocked(act.name) && setState({ ...state, exerciseType: act.name })}
                disabled={isExerciseLocked(act.name)}
              >
                {act.icon}
              </IconButton>
            );
          })}
        </div>


        <Form.Group controlId="description" style={{ marginBottom: '20px' }}>
          <Form.Label>Description:</Form.Label>
          <Form.Control
            as="textarea"
            rows={3}
            value={state.description}
            onChange={(e) => setState({ ...state, description: e.target.value })}
          />
        </Form.Group>

        <Form.Group controlId="intensity" className="form-margin">
          <Form.Label>Intensity:</Form.Label>
          <div className="intensity-options" style={{ display: 'flex', gap: '8px' }}>
            {[
              { level: 'Low', symbol: '🌿' },
              { level: 'Moderate', symbol: '🔥' },
              { level: 'High', symbol: '⚡' },
            ].map(({ level, symbol }) => {
              const isSelected = state.intensity === level;
              return (
                <Button
                  key={level}
                  variant="light"
                  style={{
                    backgroundColor: isSelected ? '#AA8453' : '#fff',
                    border: isSelected ? '2px solid #AA8453' : '1px solid #ccc',
                    color: '#000',
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    borderRadius: '8px',
                    fontWeight: isSelected ? '600' : 'normal',
                  }}
                  onClick={() => !isIntensityLocked && setState({ ...state, intensity: level })}
                  disabled={isIntensityLocked}
                >
                  {symbol} {level}
                </Button>
              );
            })}
          </div>

        </Form.Group>

        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <Button
            variant={isTracking ? 'danger' : 'success'}
            onClick={() => {
              if (isTrackingDisabled) {
                setMessage(
                  '⚠️ You cannot track a past activity in real-time. Please enter details manually.'
                );
                return;
              }

              if (!state.exerciseType) {
                setMessage('⚠️ Please select an activity before starting!');
                return;
              }

              if (!state.intensity) {
                setMessage('⚠️ Please select an intensity before starting!');
                return;
              }

              if (isTracking) {
                setState((prev) => ({ ...prev, duration: liveDuration }));
                setIsTracking(false);
                setStartTime(null);
              } else {
                setIsTracking(true);
                setStartTime(Date.now());
                setSteps(0);
                setDistance(0);
                setLiveDuration(0);
                setCaloriesBurned(0);
                setMessage('');
              }
            }}
            disabled={isTrackingDisabled}
          >
            {isTracking ? 'Stop' : 'Start'}
          </Button>

            {selectedDate.getTime() === today.getTime() && isTracking && (
              <p>Live Tracking: {liveDurationHHMMSS}</p>
            )}

          <div style={{ marginTop: '10px', textAlign: 'center' }}>
            {(isTracking ? liveDuration : state.duration) > 0 && (
              <p>Duration: {isTracking ? liveDuration : state.duration} min</p>
            )}
            <p>
              Calories burned:{' '}
              {state.intensity
                ? caloriesPerMinute[state.intensity] *
                  (isTracking ? liveDuration : state.duration)
                : 0}{' '}
              kcal
            </p>
          </div>
        </div>

        <Form.Group controlId="duration" style={{ marginBottom: '40px' }}>
          <Form.Label>Duration (in minutes):</Form.Label>
          <Form.Control
            value={isTracking ? liveDuration : state.duration}
            onChange={(e) => {
              if (!isDurationLocked) {
                const val = e.target.value;
                setState({ ...state, duration: val === '' ? '' : Number(val) });
              }
            }}
            disabled={isDurationLocked}
          />
          {isTracking && (
            <small style={{ color: 'gray' }}>
              Tracking in progress. Duration updates automatically.
            </small>
          )}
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
