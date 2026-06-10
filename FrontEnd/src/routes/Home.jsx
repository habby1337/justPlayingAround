import { Card, Result } from 'antd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBook } from '@fortawesome/free-solid-svg-icons';
import ContentPanel from '../components/core/layout/ContentPanel';
import TransactionsOverview from '../components/transactions/TransactionsOverview';
import TransactionsTable from '../components/transactions/TransactionsTable';
import useTransactions from '../hooks/transactions/useTransactions';

const Home = () => {
  const { update, remove, removeMany, loading: transactionsLoading, data } = useTransactions();

  return (
    <ContentPanel title="Fullstack Test" loading={transactionsLoading}>
      <div>
        <Card>
          <Card.Meta title="Overview" description="Overview of the total expences and Incomes" />
          <TransactionsOverview data={data} />
          {data.length > 0 && (
            <div>
              <TransactionsTable
                data={data}
                onSave={update}
                onDelete={remove}
                onDeleteMany={removeMany}
                loading={transactionsLoading}
              />
            </div>
          )}
        </Card>
      </div>
      <Result
        icon={<FontAwesomeIcon icon={faBook} size="4x" className="text-primary" />}
        title="Expense and Income Diary"
        subTitle="Create an application to track daily expenses and incomes. Users should be able
        to add, read, update, and delete expense and income entries."
      />
    </ContentPanel>
  );
};

export default Home;
