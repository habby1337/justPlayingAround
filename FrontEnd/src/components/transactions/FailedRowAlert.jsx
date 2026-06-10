import { Alert, Button, Space } from 'antd';
import { useTranslation } from 'react-i18next';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faRotateRight } from '@fortawesome/free-solid-svg-icons';

const FailedRowAlert = ({ failedCount, onRetryAll, onDismissAll }) => {
  const { t } = useTranslation();

  if (failedCount === 0) return null;

  return (
    <Alert
      className="mb-4"
      type="error"
      showIcon
      message={t('transactions.saveFailedTitle', { count: failedCount })}
      description={t('transactions.saveFailedHint')}
      action={
        <Space direction="vertical" size="small">
          <Button size="small" type="primary" icon={<FontAwesomeIcon icon={faRotateRight} />} onClick={onRetryAll}>
            {t('transactions.retryAll')}
          </Button>
          <Button size="small" danger onClick={onDismissAll}>
            {t('transactions.discardAll')}
          </Button>
        </Space>
      }
    />
  );
};

export default FailedRowAlert;
