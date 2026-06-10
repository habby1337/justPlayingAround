import { useMemo } from 'react';
import { Form, Input, InputNumber, Select } from 'antd';
import { useTranslation } from 'react-i18next';
import CostInput from '../core/controls/CostInput';

const EditableCell = ({ editing, dataIndex, inputType, children, ...restProps }) => {
  const { t } = useTranslation();

  const inputNode = useMemo(() => {
    switch (inputType) {
      case 'number':
        return <InputNumber className="w-full" />;
      case 'cost':
        return <CostInput className="w-full" />;
      case 'date':
        return <Input type="date" className="w-full" />;
      case 'select':
        return (
          <Select
            className="w-full"
            options={[
              { value: 'income', label: t('transactions.typeIncome') },
              { value: 'expense', label: t('transactions.typeExpense') }
            ]}
          />
        );
      default:
        return <Input />;
    }
  }, [inputType, t]);

  return (
    <td {...restProps}>
      {editing ? (
        <Form.Item
          name={dataIndex}
          style={{ margin: 0 }}
          rules={[{ required: true, message: t('validation.required') }]}
        >
          {inputNode}
        </Form.Item>
      ) : (
        children
      )}
    </td>
  );
};

export default EditableCell;
