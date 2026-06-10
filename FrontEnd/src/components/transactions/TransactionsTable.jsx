import { useMemo, useState } from 'react';
import { Button, Popconfirm, Typography } from 'antd';
import Table from '../core/table/Table';
import EditableCell from './EditableCell';
import useEditableTable from '../../hooks/transactions/useEditableTable';
import CostValue from '../core/controls/CostValue';
import DeleteManyButton from '../core/controls/DeleteManyButton';

const TransactionsTable = ({ data, onSave, onDelete, onDeleteMany, loading }) => {
  const { form, editingId, isEditing, edit, cancel, save, remove } = useEditableTable({ onSave, onDelete });
  const [selectedRowIds, setSelectedRowIds] = useState([]);

  const handleRemove = async id => {
    await remove(id);
    setSelectedRowIds(prev => prev.filter(rowId => rowId !== id));
  };

  const rowSelection = {
    selectedRowKeys: selectedRowIds,
    onChange: newlySelectedRowIds => setSelectedRowIds(newlySelectedRowIds),
    getCheckboxProps: () => ({
      disabled: editingId !== ''
    })
  };

  const columns = useMemo(
    () => [
      {
        title: 'Date',
        dataIndex: 'date',
        key: 'date',
        sorter: (a, b) => new Date(a.date) - new Date(b.date),
        editable: true
      },
      {
        title: 'Description',
        dataIndex: 'description',
        key: 'desc',
        editable: true
      },
      {
        title: 'Amount',
        dataIndex: 'amount',
        key: 'amount',
        sorter: (a, b) => a.amount - b.amount,
        editable: true,
        render: amount => <CostValue value={amount} />
      },
      {
        title: 'Type',
        dataIndex: 'type',
        key: 'type',
        sorter: (a, b) => a.type.localeCompare(b.type),
        editable: true
      },
      {
        title: 'Actions',
        dataIndex: 'actions',
        render: (_, record) => {
          const editable = isEditing(record);

          return editable ? (
            <span>
              <Typography.Link onClick={() => save(record.id)} style={{ marginInlineEnd: 8 }}>
                Save
              </Typography.Link>
              <Popconfirm title="Sure to cancel?" onConfirm={cancel}>
                <Button type="text" size="small">
                  Cancel
                </Button>
              </Popconfirm>
            </span>
          ) : (
            <div className="flex flex-row gap-2">
              <Typography.Link disabled={editingId !== ''} onClick={() => edit(record)}>
                Edit
              </Typography.Link>
              <Typography.Link disabled={editingId !== ''} onClick={() => handleRemove(record.id)}>
                Delete
              </Typography.Link>
            </div>
          );
        }
      }
    ],
    [isEditing, editingId, edit, cancel, save, handleRemove]
  );

  const mergedColumns = useMemo(
    () =>
      columns.map(col => {
        if (!col.editable) return col;

        return {
          ...col,
          onCell: record => ({
            record,
            dataIndex: col.dataIndex,
            title: col.title,
            editing: isEditing(record),
            inputType: col.dataIndex === 'amount' ? 'cost' : 'text'
          })
        };
      }),
    [columns, isEditing]
  );

  return (
    <Table
      form={form}
      dataSource={data}
      columns={mergedColumns}
      rowSelection={rowSelection}
      rowKey="id"
      loading={loading}
      pagination={{
        onChange: () => {
          cancel();
          setSelectedRowIds([]);
        }
      }}
      components={{ body: { cell: EditableCell } }}
      rightActions={
        <DeleteManyButton
          selectedRowIds={selectedRowIds}
          onDeleteMany={onDeleteMany}
          onDeleted={() => setSelectedRowIds([])}
        />
      }
    />
  );
};

export default TransactionsTable;
