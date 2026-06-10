import { useMemo, useState } from 'react';
import { Button, Popconfirm, Space, Spin, Tag, Typography, theme } from 'antd';
import { useTranslation } from 'react-i18next';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faAdd, faPenToSquare, faRotateRight, faTrashAlt } from '@fortawesome/free-solid-svg-icons';
import Table from '../core/table/Table';
import EditableCell from './EditableCell';
import FailedRowAlert from './FailedRowAlert';
import useEditableTable, { NEW_ROW_ID } from '../../hooks/transactions/useEditableTable';
import { SYNC_STATUS } from '../../hooks/transactions/useTransactions';
import CostValue from '../core/controls/CostValue';
import DeleteManyButton from '../core/controls/DeleteManyButton';

const { Text, Title } = Typography;
const { useToken } = theme;

const TYPE_COLORS = { income: 'success', expense: 'error' };

const getInputType = dataIndex => {
  if (dataIndex === 'amount') return 'cost';
  if (dataIndex === 'type') return 'select';
  if (dataIndex === 'date') return 'date';
  return 'text';
};

const getRowClassName = syncStatus => {
  if (syncStatus === SYNC_STATUS.FAILED) return 'transaction-row-failed';
  if (syncStatus === SYNC_STATUS.PENDING) return 'transaction-row-pending';
  return '';
};

const TransactionsTable = ({
  data,
  onSave,
  onCreate,
  onDelete,
  onDeleteMany,
  onRetryCreate,
  onDiscardCreate,
  loading
}) => {
  const { t, i18n } = useTranslation();
  const { token } = useToken();
  const { form, editingId, isEditing, edit, addNew, cancel, save, remove } = useEditableTable({
    onSave,
    onCreate,
    onDelete
  });
  const [selectedRowIds, setSelectedRowIds] = useState([]);
  const [retryingId, setRetryingId] = useState('');

  const failedRows = useMemo(() => data.filter(item => item._syncStatus === SYNC_STATUS.FAILED), [data]);

  const tableData = useMemo(() => {
    if (editingId !== NEW_ROW_ID) return data;
    return [{ id: NEW_ROW_ID, date: '', description: '', amount: 0, type: 'expense' }, ...data];
  }, [data, editingId]);

  const handleRemove = async id => {
    await remove(id);
    setSelectedRowIds(prev => prev.filter(rowId => rowId !== id));
  };

  const handleRetry = async id => {
    setRetryingId(id);
    try {
      await onRetryCreate(id);
    } finally {
      setRetryingId('');
    }
  };

  const handleRetryAll = async () => {
    await Promise.all(failedRows.map(row => onRetryCreate(row.id)));
  };

  const handleDiscardAll = () => {
    failedRows.forEach(row => onDiscardCreate(row.id));
  };

  const rowSelection = {
    selectedRowKeys: selectedRowIds,
    onChange: newlySelectedRowIds => setSelectedRowIds(newlySelectedRowIds),
    getCheckboxProps: record => ({
      disabled:
        editingId !== '' ||
        record.id === NEW_ROW_ID ||
        record._syncStatus === SYNC_STATUS.PENDING ||
        record._syncStatus === SYNC_STATUS.FAILED
    })
  };

  const columns = useMemo(
    () => [
      {
        title: t('transactions.columnDate'),
        dataIndex: 'date',
        key: 'date',
        sorter: (a, b) => new Date(a.date) - new Date(b.date),
        editable: true
      },
      {
        title: t('transactions.columnDescription'),
        dataIndex: 'description',
        key: 'desc',
        editable: true
      },
      {
        title: t('transactions.columnAmount'),
        dataIndex: 'amount',
        key: 'amount',
        sorter: (a, b) => a.amount - b.amount,
        editable: true,
        align: 'right',
        render: amount => <CostValue value={amount} alignStart={false} />
      },
      {
        title: t('transactions.columnType'),
        dataIndex: 'type',
        key: 'type',
        sorter: (a, b) => a.type.localeCompare(b.type),
        editable: true,
        render: type => (
          <Tag color={TYPE_COLORS[type] || 'default'} className="min-w-[5.5rem] text-center">
            {type === 'income' ? t('transactions.typeIncome') : t('transactions.typeExpense')}
          </Tag>
        )
      },
      {
        title: t('transactions.columnActions'),
        dataIndex: 'actions',
        width: 220,
        render: (_, record) => {
          const editable = isEditing(record);
          const isNewRow = record.id === NEW_ROW_ID;

          if (record._syncStatus === SYNC_STATUS.PENDING) {
            return (
              <Space size="small">
                <Spin size="small" />
                <Text type="secondary" className="text-xs">
                  {t('transactions.saving')}
                </Text>
              </Space>
            );
          }

          if (record._syncStatus === SYNC_STATUS.FAILED) {
            return (
              <Space size="small" wrap>
                <Tag color="error">{t('transactions.saveFailed')}</Tag>
                <Button
                  type="primary"
                  size="small"
                  loading={retryingId === record.id}
                  icon={<FontAwesomeIcon icon={faRotateRight} />}
                  onClick={() => handleRetry(record.id)}
                >
                  {t('transactions.retry')}
                </Button>
                <Button size="small" danger onClick={() => onDiscardCreate(record.id)}>
                  {t('transactions.discard')}
                </Button>
              </Space>
            );
          }

          return editable ? (
            <Space size="small">
              <Button type="primary" size="small" onClick={() => save(record.id)}>
                {t('transactions.save')}
              </Button>
              <Popconfirm title={t('transactions.cancelConfirm')} onConfirm={cancel}>
                <Button size="small">{t('transactions.cancel')}</Button>
              </Popconfirm>
            </Space>
          ) : (
            <Space size="small">
              <Button
                type="text"
                size="small"
                disabled={editingId !== ''}
                icon={<FontAwesomeIcon icon={faPenToSquare} />}
                onClick={() => edit(record)}
              >
                {t('transactions.edit')}
              </Button>
              {!isNewRow && (
                <Button
                  type="text"
                  size="small"
                  danger
                  disabled={editingId !== ''}
                  icon={<FontAwesomeIcon icon={faTrashAlt} />}
                  onClick={() => handleRemove(record.id)}
                >
                  {t('transactions.delete')}
                </Button>
              )}
            </Space>
          );
        }
      }
    ],
    [isEditing, editingId, edit, cancel, save, handleRemove, handleRetry, onDiscardCreate, retryingId, t, i18n.language]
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
            editing: isEditing(record),
            inputType: getInputType(col.dataIndex)
          })
        };
      }),
    [columns, isEditing]
  );

  const syncedCount = data.filter(item => item._syncStatus !== SYNC_STATUS.PENDING).length;

  return (
    <div>
      <div
        className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
        style={{ borderBottom: `1px solid ${token.colorBorderSecondary}`, paddingBottom: 16 }}
      >
        <div>
          <Title level={4} className="!mb-1">
            {t('transactions.tableTitle')}
          </Title>
          <Text type="secondary">{t('transactions.tableDescription')}</Text>
        </div>
        <Space wrap>
          <DeleteManyButton
            selectedRowIds={selectedRowIds}
            onDeleteMany={onDeleteMany}
            onDeleted={() => setSelectedRowIds([])}
          />
          <Button type="primary" disabled={editingId !== ''} onClick={addNew} icon={<FontAwesomeIcon icon={faAdd} />}>
            {t('transactions.add')}
          </Button>
        </Space>
      </div>

      <FailedRowAlert failedCount={failedRows.length} onRetryAll={handleRetryAll} onDismissAll={handleDiscardAll} />

      {!loading && (
        <Text type="secondary" className="mb-3 block text-xs">
          {t('transactions.count', { count: syncedCount })}
        </Text>
      )}

      <Table
        compact
        form={form}
        dataSource={tableData}
        columns={mergedColumns}
        rowSelection={rowSelection}
        rowKey="id"
        loading={loading}
        tableClassName="transactions-data-table"
        onRow={record => ({
          className: getRowClassName(record._syncStatus)
        })}
        pagination={{
          onChange: () => {
            cancel();
            setSelectedRowIds([]);
          }
        }}
        components={{ body: { cell: EditableCell } }}
      />
    </div>
  );
};

export default TransactionsTable;
