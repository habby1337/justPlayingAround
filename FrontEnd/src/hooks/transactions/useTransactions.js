import { useCallback, useState, useEffect } from 'react';
import Api from '../../helpers/core/Api';

const useTransactions = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

  const apidata = [
    {
      id: '8a55260d-ecef-4521-8ed7-cc32fe58cf46',
      date: '2026-01-01',
      description: 'Salary',
      amount: 100000,
      type: 'income'
    },
    {
      id: '8a55260d-ecef-4521-8ed7-cc32fe58cf47',
      date: '2026-01-02',
      description: 'Rent',
      amount: 400000,
      type: 'expense'
    }
  ];
  const fetchAll = useCallback(
    () =>
      new Promise(resolve => {
        setTimeout(() => {
          setData(apidata);
          resolve();
        }, 1000);
      }),
    []
  );

  const update = (id, row) =>
    Api.patch(`/transactions/${id}`, row)
      .then(res => setData(prev => prev.map(item => (item.id === id ? { ...item, ...row } : item))))
      .catch(err => console.log('error updating data:', err));

  const remove = id =>
    Api.delete(`/transactions/${id}`)
      .then(() => setData(prev => prev.filter(item => item.id !== id)))
      .catch(err => console.log('error removing data:', err));

  const removeMany = ids =>
    Promise.all(ids.map(id => Api.delete(`/transactions/${id}`)))
      .then(() => setData(prev => prev.filter(item => !ids.includes(item.id))))
      .catch(err => console.log('error removing many data:', err));

  useEffect(() => {
    setLoading(true);
    fetchAll().finally(() => setLoading(false));
  }, [fetchAll]);

  return { data, loading, update, remove, removeMany, refetch: fetchAll };
};

export default useTransactions;
