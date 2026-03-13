import { Card } from "../components/Card";
import { CategoryPieChart, OrdersGrowthChart, RevenueBarChart } from "../components/Charts";
import { categorySeries, growthSeries, revenueSeries } from "../data";

export function AnalyticsPage() {
  return (
    <>
      <div className="grid gap-5 xl:grid-cols-2">
        <Card title="Monthly revenue">
          <RevenueBarChart data={revenueSeries} />
        </Card>
        <Card title="Sales by category">
          <CategoryPieChart data={categorySeries} />
        </Card>
      </div>
      <div className="mt-5">
        <Card title="Orders growth">
          <OrdersGrowthChart data={growthSeries} />
        </Card>
      </div>
    </>
  );
}
