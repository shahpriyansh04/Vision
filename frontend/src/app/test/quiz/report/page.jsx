"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import DemoBadge from "@/components/demo-badge";
import { loadReport, summarize } from "@/lib/quiz";
import { cn } from "@/lib/utils";
import {
  Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { AlertTriangle, CheckCircle, XCircle } from "lucide-react";

const RESULT = {
  1: { Icon: CheckCircle, color: "text-good" },
  0.5: { Icon: AlertTriangle, color: "text-partial" },
  0: { Icon: XCircle, color: "text-destructive" },
};

const HEADING = "font-display text-[26px] leading-tight";
const AXIS = { tick: { fill: "var(--muted-foreground)", fontSize: 13 }, tickLine: false };
const TOOLTIP = {
  contentStyle: {
    background: "var(--popover)", border: "1px solid var(--input)", borderRadius: 2, fontSize: 14,
  },
  itemStyle: { color: "var(--foreground)" },
  labelStyle: { color: "var(--muted-foreground)" },
};

// Slice names sit outside the pie, in the text colour
function SliceLabel({ x, y, textAnchor, name, percent }) {
  return (
    <text x={x} y={y} textAnchor={textAnchor} dominantBaseline="central" fill="var(--foreground)" fontSize="14">
      {`${name} ${(percent * 100).toFixed(0)}%`}
    </text>
  );
}

function Insights({ title, results, Icon, color }) {
  return (
    <div>
      <h3 className="flex items-center gap-2 text-[17px] font-semibold">
        <Icon className={cn("size-5", color)} aria-hidden="true" />
        {title}
      </h3>
      <ul className="mt-3 border-t">
        {results.map((result, index) => (
          <li key={index} className="grid grid-cols-[2.5rem_minmax(0,1fr)] border-b py-3 leading-normal break-words">
            <span className="font-display text-lg leading-6 text-muted-foreground">{result.label}:</span>
            <span>{result.text}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function QuizReportPage() {
  const [report, setReport] = useState();

  useEffect(() => setReport(loadReport()), []);

  if (report === undefined) return <div className="p-10 text-muted-foreground">Loading...</div>;
  if (!report) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
        <p className="font-display text-2xl">There is no finished quiz in this tab.</p>
        <Link
          href="/test"
          className="font-medium underline decoration-input underline-offset-4 hover:decoration-foreground"
        >
          Back to the lecture
        </Link>
      </main>
    );
  }

  const summary = summarize(report);

  const timeData = summary.results.map((result) => ({
    name: result.label,
    time: result.timeTaken,
  }));

  const scoreData = summary.results
    .filter((result) => result.score > 0)
    .map((result) => ({ name: result.label, value: result.score }));

  return (
    <main className="mx-auto max-w-[1200px] px-5 pt-10 pb-20 sm:px-10 sm:pt-14">
      {/* Header Section */}
      <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
        <h1 className="font-display text-[44px] leading-tight tracking-[-0.018em]">Quiz Report</h1>
        <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1 pb-1.5 text-muted-foreground">
          <span>
            {report.topic}, attempted on{" "}
            {new Date(report.finishedAt).toLocaleDateString()}
          </span>
          {report.demo && <DemoBadge>Demo quiz</DemoBadge>}
        </p>
      </header>

      {/* Performance Overview */}
      <section className="mt-6 grid grid-cols-2 border-y border-foreground lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        {[
          {
            title: "Score",
            value: `${summary.percent.toFixed(1)}%`,
            subtext: `${summary.score} / ${summary.results.length} Points`,
          },
          {
            title: "Time Taken",
            value: `${(summary.totalTime / 60).toFixed(1)} mins`,
            subtext: "Total Time",
          },
          {
            title: "Questions",
            value: summary.results.length,
            subtext: "Total Questions",
          },
          {
            title: "Avg. Time per Question",
            value: `${summary.averageTime.toFixed(1)} s`,
            subtext: "Per Question",
          },
        ].map((item, index) => (
          <div
            key={item.title}
            className={cn(
              "flex flex-col border-input px-4 py-5 sm:px-7 lg:border-l",
              index % 2 === 0 ? "pl-0 sm:pl-0 lg:pl-7" : "border-l",
              index === 0 && "lg:border-l-0 lg:pl-0",
              index > 1 && "max-lg:border-t"
            )}
          >
            <h2 className="text-[15px] font-medium">{item.title}</h2>
            <p
              className={cn(
                "mt-auto pt-3 font-display leading-none",
                index === 0 ? "text-[44px] lg:text-[60px]" : "text-[32px] lg:text-[36px]"
              )}
            >
              {item.value}
            </p>
            <p className="mt-2 text-[15px] text-muted-foreground">{item.subtext}</p>
          </div>
        ))}
      </section>

      {/* Charts Section */}
      <section className="mt-12 grid gap-x-14 gap-y-12 md:grid-cols-2">
        <div className="min-w-0">
          <h2 className={HEADING}>Time Taken per Question</h2>
          <ResponsiveContainer width="100%" height={300} className="mt-5">
            <BarChart data={timeData} margin={{ top: 8, right: 0, bottom: 0, left: 0 }}>
              <CartesianGrid vertical={false} stroke="var(--border)" />
              <XAxis dataKey="name" {...AXIS} axisLine={{ stroke: "var(--foreground)" }} />
              <YAxis
                {...AXIS}
                axisLine={false}
                width={52}
                label={{
                  value: "Time (seconds)",
                  angle: -90,
                  position: "insideLeft",
                  fill: "var(--muted-foreground)",
                  fontSize: 13,
                  style: { textAnchor: "middle" },
                }}
              />
              <Tooltip {...TOOLTIP} cursor={{ fill: "var(--accent)" }} />
              <Bar dataKey="time" isAnimationActive={false} fill="var(--primary)" maxBarSize={34} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="min-w-0">
          <h2 className={HEADING}>Topic Performance</h2>
          <ResponsiveContainer width="100%" height={300} className="mt-5">
            <PieChart>
              <Pie
                data={scoreData}
                cx="50%"
                cy="50%"
                outerRadius={96}
                startAngle={90}
                endAngle={-270}
                stroke="var(--background)"
                strokeWidth={3}
                dataKey="value"
                isAnimationActive={false}
                labelLine={false}
                label={SliceLabel}
              >
                {scoreData.map((entry) => (
                  <Cell key={entry.name} fill="var(--primary)" />
                ))}
              </Pie>
              <Tooltip {...TOOLTIP} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Detailed Question Analysis */}
      <section className="mt-14">
        <h2 className={HEADING}>Question Analysis</h2>
        <ol className="mt-4 border-t border-foreground">
          {summary.results.map((result, index) => {
            const { Icon, color } = RESULT[result.score];
            return (
              <li
                key={index}
                className="grid gap-x-8 gap-y-3 border-b border-input py-6 md:grid-cols-[150px_minmax(0,1fr)]"
              >
                <div className="flex items-center justify-between gap-3 md:block">
                  <p className="font-display text-xl">Question {index + 1}</p>
                  <p className={cn("flex items-center gap-1.5 font-semibold md:mt-2", color)}>
                    <Icon className="size-[18px]" aria-hidden="true" />
                    {result.score} / 1
                  </p>
                </div>
                <div className="min-w-0 break-words">
                  <p className="font-display text-xl leading-snug text-pretty">{result.text}</p>
                  <dl className="mt-4 grid gap-x-8 gap-y-3 leading-normal sm:grid-cols-[1fr_1fr_165px]">
                    <div>
                      <dt className="text-sm text-muted-foreground">Your Answer:</dt>
                      <dd className={cn("font-medium", color)}>{result.userAnswer || "Not answered"}</dd>
                    </div>
                    <div>
                      <dt className="text-sm text-muted-foreground">Correct Answer:</dt>
                      <dd className="font-medium">{result.correctAnswer}</dd>
                    </div>
                    <div>
                      <dt className="text-sm text-muted-foreground">Time Taken:</dt>
                      <dd>
                        {result.timeTaken} seconds
                        {result.tries > 1 && ", two tries"}
                      </dd>
                    </div>
                  </dl>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Improvement Insights */}
      <section className="mt-14">
        <h2 className={HEADING}>Improvement Insights</h2>
        <div className="mt-6 grid gap-x-14 gap-y-10 md:grid-cols-2">
          <Insights title="Areas to Improve" results={summary.toImprove} Icon={XCircle} color="text-destructive" />
          <Insights title="Strengths" results={summary.strengths} Icon={CheckCircle} color="text-good" />
        </div>
      </section>
    </main>
  );
}
