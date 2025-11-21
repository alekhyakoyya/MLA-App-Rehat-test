import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './statistics.css';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const Statistics = ({ currentUser }) => {
  const [data, setData] = useState([]);
  const [timeframe, setTimeframe] = useState('weekly'); // Team2AV2

  useEffect(() => {
    const url = `http://localhost:5050/stats/${currentUser}`;

    axios.get(url)
      .then(response => {
        setData(response.data.stats);
      })
      .catch(error => {
        console.error('There was an error fetching the data!', error);
      });
  }, [currentUser]);

  const currentUserData = data.find(item => item.username === currentUser);
    const chartData = currentUserData ? {
    labels: currentUserData.exercises.map(item => item.exerciseType),
    datasets: [
      {
        label: 'Total Duration (min)',
        data: currentUserData.exercises.map(item => item.totalDuration),
        backgroundColor: '#AA8453',
      },
    ],
  } : null;
  return (
    <div className="stats-container">
      <h4>Well done, {currentUser}! This is your overall effort:</h4>
      {currentUserData && chartData && (
        <div className="chart-container">
          <Bar data={chartData} />
        </div>
      )}
      
      {currentUserData ? (
        currentUserData.exercises.map((item, index) => (
          <div key={index} className="exercise-data">
            <div><strong>{item.exerciseType}</strong></div>
            <div>Total Duration: {item.totalDuration} min</div>
          </div>
        ))
      ) : (
        <p>No data available</p>
      )}
    </div>
  );
};

export default Statistics;
