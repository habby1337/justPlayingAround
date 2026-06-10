import { Card, Result, Typography } from 'antd';
import { useTranslation } from 'react-i18next';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBook } from '@fortawesome/free-solid-svg-icons';
import ContentPanel from '../components/core/layout/ContentPanel';
import TransactionsOverview from '../components/transactions/TransactionsOverview';
import TransactionsTable from '../components/transactions/TransactionsTable';
import useTransactions from '../hooks/transactions/useTransactions';

const { Title, Text } = Typography;

const Home = () => {
  const { t } = useTranslation();
  const {
    create,
    retryCreate,
    discardCreate,
    update,
    remove,
    removeMany,
    loading: transactionsLoading,
    data
  } = useTransactions();

  return (
    <ContentPanel title="Fullstack Test" loading={transactionsLoading}>
      <Card className="mb-6">
        <Title level={4} className="!mb-1">
          {t('transactions.overviewTitle')}
        </Title>
        <Text type="secondary">{t('transactions.overviewDescription')}</Text>
        <TransactionsOverview data={data} loading={transactionsLoading} />
      </Card>

      <Card styles={{ body: { paddingTop: 20 } }}>
        <TransactionsTable
          data={data}
          onSave={update}
          onCreate={create}
          onDelete={remove}
          onDeleteMany={removeMany}
          onRetryCreate={retryCreate}
          onDiscardCreate={discardCreate}
          loading={transactionsLoading}
        />
      </Card>

      <Result
        className="mt-6"
        icon={<FontAwesomeIcon icon={faBook} size="4x" className="text-primary" />}
        title="Expense and Income Diary"
        subTitle="Create an application to track daily expenses and incomes. Users should be able
        to add, read, update, and delete expense and income entries."
      />
    </ContentPanel>
  );
};

export default Home;
