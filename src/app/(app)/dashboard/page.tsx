"use client";

import { useState, useEffect } from "react";
import { StatsCard } from "@/components/dashboard/stats-card";
import {
  ClipboardCheck,
  ClipboardList,
  ClipboardX,
  Hourglass,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/use-auth";
import { useFirestore } from "@/firebase";
import { collection, query, where, onSnapshot, orderBy, limit } from "firebase/firestore";
import type { TestCase } from "@/types";
import { format, formatDistanceToNow } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";

export default function DashboardPage() {
  const { user } = useAuth();
  const db = useFirestore();
  const [stats, setStats] = useState({ total: 0, passed: 0, failed: 0, pending: 0 });
  const [recentActivities, setRecentActivities] = useState<TestCase[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const testCasesCol = collection(db, "test-cases");
    const q = query(testCasesCol, where("createdBy", "==", user.uid));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const allTestCases = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as TestCase));
      
      const newStats = {
        total: allTestCases.length,
        passed: allTestCases.filter(tc => tc.status === 'Pass').length,
        failed: allTestCases.filter(tc => tc.status === 'Fail').length,
        pending: allTestCases.filter(tc => tc.status === 'Pending').length,
      };
      setStats(newStats);

      const recentQuery = query(q, orderBy("updatedAt", "desc"), limit(5));
      onSnapshot(recentQuery, (recentSnapshot) => {
        const recent = recentSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as TestCase));
        setRecentActivities(recent);
        setLoading(false);
      });
    });

    return () => unsubscribe();
  }, [user, db]);

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back! Here&apos;s an overview of your testing activities.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {loading ? (
          <>
            <Skeleton className="h-[126px]" />
            <Skeleton className="h-[126px]" />
            <Skeleton className="h-[126px]" />
            <Skeleton className="h-[126px]" />
          </>
        ) : (
          <>
            <StatsCard
              title="Total Test Cases"
              value={stats.total.toLocaleString()}
              icon={ClipboardList}
            />
            <StatsCard
              title="Passed"
              value={stats.passed.toLocaleString()}
              icon={ClipboardCheck}
              description={`${stats.total > 0 ? ((stats.passed / stats.total) * 100).toFixed(1) : 0}% success rate`}
            />
            <StatsCard
              title="Failed"
              value={stats.failed.toLocaleString()}
              icon={ClipboardX}
              description={`${stats.total > 0 ? ((stats.failed / stats.total) * 100).toFixed(1) : 0}% failure rate`}
            />
            <StatsCard
              title="Pending"
              value={stats.pending.toLocaleString()}
              icon={Hourglass}
              description="Awaiting execution"
            />
          </>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>
            A log of the most recent test case status changes.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-4">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Test Case</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Last Updated</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentActivities.length > 0 ? (
                  recentActivities.map((activity) => (
                    <TableRow key={activity.id}>
                      <TableCell className="font-medium">{activity.id.substring(0, 8)}...</TableCell>
                      <TableCell>{activity.title}</TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            activity.status === "Pass"
                              ? "default"
                              : activity.status === "Fail"
                              ? "destructive"
                              : "secondary"
                          }
                          className={activity.status === "Pass" ? "bg-green-600" : ""}
                        >
                          {activity.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {activity.updatedAt ? formatDistanceToNow(activity.updatedAt.toDate(), { addSuffix: true }) : 'N/A'}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={4} className="h-24 text-center">
                      No recent activity.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
