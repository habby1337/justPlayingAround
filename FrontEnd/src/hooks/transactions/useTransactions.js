import { useCallback, useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import Api from '../../helpers/core/Api';

export const SYNC_STATUS = {
  PENDING: 'pending',
  FAILED: 'failed',
  OK: 'ok'
};

const isTempId = id => String(id).startsWith('temp-');

const toPayload = row => ({
  date: row.date,
  description: row.description,
  amount: row.amount,
  type: row.type
});

const stripSyncMeta = item => {
  const { _syncStatus, ...rest } = item;
  return rest;
};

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

  const create = async row => {
    const tempId = `temp-${uuidv4()}`;
    const optimisticItem = { ...toPayload(row), id: tempId, _syncStatus: SYNC_STATUS.PENDING };

    setData(prev => [optimisticItem, ...prev]);

    try {
      const res = await Api.post('/transactions', toPayload(row));
      const serverItem = stripSyncMeta(res.data ?? { ...toPayload(row), id: uuidv4() });
      setData(prev => prev.map(item => (item.id === tempId ? { ...serverItem, _syncStatus: SYNC_STATUS.OK } : item)));
      return serverItem;
    } catch (err) {
      setData(prev => prev.map(item => (item.id === tempId ? { ...item, _syncStatus: SYNC_STATUS.FAILED } : item)));
      throw err;
    }
  };

  const retryCreate = async id => {
    let payload;

    setData(prev => {
      const item = prev.find(entry => entry.id === id);
      if (!item || item._syncStatus !== SYNC_STATUS.FAILED) return prev;

      payload = toPayload(item);
      return prev.map(entry => (entry.id === id ? { ...entry, _syncStatus: SYNC_STATUS.PENDING } : entry));
    });

    if (!payload) return undefined;

    try {
      const res = await Api.post('/transactions', payload);
      const serverItem = stripSyncMeta(res.data ?? { ...payload, id: uuidv4() });
      setData(prev => prev.map(entry => (entry.id === id ? { ...serverItem, _syncStatus: SYNC_STATUS.OK } : entry)));
      return undefined;
    } catch (err) {
      setData(prev => prev.map(entry => (entry.id === id ? { ...entry, _syncStatus: SYNC_STATUS.FAILED } : entry)));
      throw err;
    }
  };

  const discardCreate = id => {
    if (!isTempId(id)) return;
    setData(prev => prev.filter(item => item.id !== id));
  };

  const update = (id, row) =>
    Api.patch(`/transactions/${id}`, toPayload(row))
      .then(() => setData(prev => prev.map(item => (item.id === id ? { ...item, ...toPayload(row) } : item))))
      .catch(err => console.log('error updating data:', err));

  const remove = id => {
    if (isTempId(id)) {
      setData(prev => prev.filter(item => item.id !== id));
      return Promise.resolve();
    }

    return Api.delete(`/transactions/${id}`)
      .then(() => setData(prev => prev.filter(item => item.id !== id)))
      .catch(err => console.log('error removing data:', err));
  };

  const removeMany = ids =>
    Promise.all(ids.map(id => remove(id))).catch(err => console.log('error removing many data:', err));

  useEffect(() => {
    setLoading(true);
    fetchAll().finally(() => setLoading(false));
  }, [fetchAll]);

  return { data, loading, create, retryCreate, discardCreate, update, remove, removeMany, refetch: fetchAll };
};

export default useTransactions;
