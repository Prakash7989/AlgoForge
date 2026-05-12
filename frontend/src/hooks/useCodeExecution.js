import { useState } from 'react';
import api from '../services/api';

export const useCodeExecution = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const executeCode = async (code, language, problemId) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post('/execute', { code, language, problemId });
      return response.data;
    } catch (err) {
      setError(err.response?.data?.message || 'Execution failed');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const submitCode = async (code, language, problemId) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post('/submit', { code, language, problemId });
      return response.data;
    } catch (err) {
      setError(err.response?.data?.message || 'Submission failed');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { executeCode, submitCode, loading, error };
};
