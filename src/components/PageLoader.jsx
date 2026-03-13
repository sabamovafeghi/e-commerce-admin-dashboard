import { Card } from "./Card";
import { Shell } from "./Shell";
import { Skeleton } from "./Skeleton";

export function PageLoader() {
  return (
    <Shell title="Loading" subtitle="Preparing dashboard data and charts.">
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Card key={index}>
            <Skeleton className="h-5 w-24" />
            <Skeleton className="mt-5 h-10 w-32" />
          </Card>
        ))}
      </div>
      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <Card>
          <Skeleton className="h-72 w-full" />
        </Card>
        <Card>
          <Skeleton className="h-72 w-full" />
        </Card>
      </div>
    </Shell>
  );
}
