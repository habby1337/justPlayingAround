import { useState } from 'react';
import { Form } from 'antd';

const useEditableTable = ({ onSave, onDelete }) => {
  const [form] = Form.useForm();
  const [editingId, setEditingId] = useState('');

  const isEditing = record => record.id === editingId;

  const edit = record => {
    form.setFieldsValue({ ...record });
    setEditingId(record.id);
  };

  const cancel = () => setEditingId('');

  const save = async id => {
    const row = await form.validateFields();
    await onSave(id, row);
    setEditingId('');
  };

  const remove = async id => {
    await onDelete(id);
  };

  return { form, editingId, isEditing, edit, cancel, save, remove };
};

export default useEditableTable;
