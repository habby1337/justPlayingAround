import { useMemo } from 'react';
import { Card, Col, Row, Skeleton, Typography, theme } from 'antd';
import { useTranslation } from 'react-i18next';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowDownLong, faArrowUpLong, faScaleBalanced } from '@fortawesome/free-solid-svg-icons';
import CostValue from '../core/controls/CostValue';

const { Text } = Typography;
const { useToken } = theme;

const getBalanceColor = (balance, token) => {
  if (balance > 0) return token.colorSuccess;
  if (balance < 0) return token.colorError;
  return token.colorTextSecondary;
};

const StatCard = ({ title, subtitle, value, icon, iconColor, iconBg, loading }) => (
  <Card bordered={false} className="h-full">
    {loading ? (
      <Skeleton active paragraph={{ rows: 2 }} />
    ) : (
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <Text type="secondary" className="text-sm">
            {title}
          </Text>
          <CostValue value={value} className="mt-2 [&_span]:text-2xl [&_span]:font-semibold" />
          {subtitle && (
            <Text type="secondary" className="mt-1 block text-xs">
              {subtitle}
            </Text>
          )}
        </div>
        <div
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
          style={{ backgroundColor: iconBg }}
        >
          <FontAwesomeIcon icon={icon} style={{ color: iconColor }} />
        </div>
      </div>
    )}
  </Card>
);

const TransactionsOverview = ({ data, loading }) => {
  const { t } = useTranslation();
  const { token } = useToken();

  const stats = useMemo(() => {
    const expenses = data.filter(item => item.type === 'expense');
    const incomes = data.filter(item => item.type === 'income');

    const expensesTotal = expenses.reduce((sum, item) => sum + item.amount, 0);
    const incomesTotal = incomes.reduce((sum, item) => sum + item.amount, 0);

    return {
      expensesTotal,
      incomesTotal,
      balance: incomesTotal - expensesTotal,
      expensesCount: expenses.length,
      incomesCount: incomes.length
    };
  }, [data]);

  const balanceColor = getBalanceColor(stats.balance, token);

  return (
    <div className="pt-4">
      <Row gutter={[16, 16]}>
        <Col xs={24} md={8}>
          <StatCard
            loading={loading}
            title={t('transactions.totalExpenses')}
            subtitle={t('transactions.entryCount', { count: stats.expensesCount })}
            value={stats.expensesTotal}
            icon={faArrowDownLong}
            iconColor={token.colorError}
            iconBg={`${token.colorError}15`}
          />
        </Col>
        <Col xs={24} md={8}>
          <StatCard
            loading={loading}
            title={t('transactions.totalIncomes')}
            subtitle={t('transactions.entryCount', { count: stats.incomesCount })}
            value={stats.incomesTotal}
            icon={faArrowUpLong}
            iconColor={token.colorSuccess}
            iconBg={`${token.colorSuccess}15`}
          />
        </Col>
        <Col xs={24} md={8}>
          <StatCard
            loading={loading}
            title={t('transactions.netBalance')}
            subtitle={t('transactions.balanceHint')}
            value={stats.balance}
            icon={faScaleBalanced}
            iconColor={balanceColor}
            iconBg={`${balanceColor}15`}
          />
        </Col>
      </Row>
    </div>
  );
};

export default TransactionsOverview;
