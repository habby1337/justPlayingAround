import { useState } from 'react';
import { Form } from 'antd';
import dayjs from 'dayjs';

export const NEW_ROW_ID = '__new__';

const useEditableTable = ({ onSave, onCreate, onDelete }) => {
  const [form] = Form.useForm();
  const [editingId, setEditingId] = useState('');

  const isEditing = record => record.id === editingId;

  const edit = record => {
    if (record._syncStatus === 'pending' || record._syncStatus === 'failed') return;
    form.setFieldsValue({ ...record });
    setEditingId(record.id);
  };

  const addNew = () => {
    form.setFieldsValue({
      date: dayjs().format('YYYY-MM-DD'),
      description: '',
      amount: 0,
      type: 'expense'
    });
    setEditingId(NEW_ROW_ID);
  };

  const cancel = () => setEditingId('');

  const save = async id => {
    const row = await form.validateFields();

    if (id === NEW_ROW_ID) {
      try {
        await onCreate(row);
      } finally {
        setEditingId('');
      }
      return;
    }

    await onSave(id, row);
    setEditingId('');
  };

  const remove = async id => {
    await onDelete(id);
  };

  return { form, editingId, isEditing, edit, addNew, cancel, save, remove };
};

export default useEditableTable;
