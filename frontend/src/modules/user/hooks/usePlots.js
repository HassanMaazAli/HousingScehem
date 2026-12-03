
import { useEffect, useState } from 'react';
import { plotService } from '../services/plotService';

export default function usePlots() {
  const [plots, setPlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    const fetchPlots = async () => {
      try {
        setLoading(true);
        setError('');

        const data = await plotService.getPlots();

        if (active) {
          setPlots(data);
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Could not load plots.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchPlots();

    return () => {
      active = false;
    };
  }, []);

  return { plots, loading, error };
}
