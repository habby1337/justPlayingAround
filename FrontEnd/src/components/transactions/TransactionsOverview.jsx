import { useMemo } from 'react';
import { Card } from 'antd';
import CostValue from '../core/controls/CostValue';

const TransactionsOverview = ({ data }) => {
  const totals = useMemo(
    () => ({
      expenses: data.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0),
      incomes: data.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0)
    }),
    [data]
  );
  return (
    <div className="flex flex-row justify-around gap-2 pt-5">
      <Card>
        <Card.Meta title="Total Expences" />
        <CostValue value={totals.expenses} />
      </Card>
      <Card>
        <Card.Meta title="Total Incomes" />
        <CostValue value={totals.incomes} />
      </Card>
    </div>
  );
};

export default TransactionsOverview;
