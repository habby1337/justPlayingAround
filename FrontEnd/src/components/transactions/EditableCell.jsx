import { useMemo } from 'react';
import { Form, Input, InputNumber } from 'antd';
import CostInput from '../core/controls/CostInput';

const EditableCell = ({ editing, dataIndex, title, inputType, record, index, children, ...restProps }) => {
  const inputNode = useMemo(() => {
    switch (inputType) {
      case 'number':
        return <InputNumber />;
      case 'cost':
        return <CostInput />;
      default:
        return <Input />;
    }
  }, [inputType]);

  return (
    <td {...restProps}>
      {editing ? (
        <Form.Item
          name={dataIndex}
          style={{ margin: 0 }}
          rules={[{ required: true, message: 'This field is required' }]}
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
