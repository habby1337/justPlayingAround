import { Button, Popconfirm } from 'antd';
import { useTranslation } from 'react-i18next';

const DeleteManyButton = ({ selectedRowIds, onDeleteMany, onDeleted }) => {
  const { t } = useTranslation();

  if (selectedRowIds.length === 0) return null;

  const handleMassDelete = async () => {
    await onDeleteMany(selectedRowIds);
    onDeleted();
  };

  return (
    <Popconfirm title={t('common.sureToDeleteMany', { count: selectedRowIds.length })} onConfirm={handleMassDelete}>
      <Button danger size="small">
        {t('common.deleteMany', { count: selectedRowIds.length })}
      </Button>
    </Popconfirm>
  );
};

export default DeleteManyButton;
