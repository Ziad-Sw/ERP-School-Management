'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import * as XLSX from 'xlsx';

import type { DashboardStats, WeeklyActivityPoint } from '../types';

export const KPIS_SHEET = 'KPIs';
export const ACTIVITY_SHEET = 'Weekly activity';
export const PERFORMANCE_SHEET = 'Performance';

const KPI_METRICS = ['meetingRequests', 'totalStudents', 'earnings', 'earningsChangePercent'];
const PERFORMANCE_METRICS = ['staffPerformance', 'teacherEngagement'];
const ACTIVITY_DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

function numberCell(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string') {
    const parsed = Number(value.replace(/[,\s٬]/g, ''));
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

function rowsOf(sheet: XLSX.WorkSheet | undefined): unknown[][] {
  if (!sheet) return [];
  return XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, blankrows: false });
}

function headerIndex(header: unknown[], name: string): number {
  return header.findIndex((cell) => String(cell ?? '').trim() === name);
}

/** Builds the workbook the dashboard exports: KPI values, the weekly series and both performance figures. */
export function buildDashboardWorkbook(stats: DashboardStats): XLSX.WorkBook {
  const workbook = XLSX.utils.book_new();

  const kpiSheet = XLSX.utils.aoa_to_sheet([
    ['metric', 'value'],
    ['meetingRequests', stats.meetingRequests],
    ['totalStudents', stats.totalStudents],
    ['earnings', stats.earnings.amount],
    ['earningsChangePercent', stats.earnings.changePercent],
  ]);
  XLSX.utils.book_append_sheet(workbook, kpiSheet, KPIS_SHEET);

  const activitySheet = XLSX.utils.aoa_to_sheet([
    ['day', 'maleCount', 'femaleCount'],
    ...stats.weeklyActivity.map((point) => [point.day, point.maleCount, point.femaleCount]),
  ]);
  XLSX.utils.book_append_sheet(workbook, activitySheet, ACTIVITY_SHEET);

  const performanceSheet = XLSX.utils.aoa_to_sheet([
    ['metric', 'percent', 'count'],
    ['staffPerformance', stats.staffPerformance.percent, stats.staffPerformance.count],
    ['teacherEngagement', stats.teacherEngagement.percent, stats.teacherEngagement.count],
  ]);
  XLSX.utils.book_append_sheet(workbook, performanceSheet, PERFORMANCE_SHEET);

  return workbook;
}

/** Reads a workbook back into dashboard stats, or null when the columns do not match. */
export function parseDashboardWorkbook(data: ArrayBuffer): DashboardStats | null {
  let workbook: XLSX.WorkBook;
  try {
    workbook = XLSX.read(data, { type: 'array' });
  } catch {
    return null;
  }

  const kpiRows = rowsOf(workbook.Sheets[KPIS_SHEET]);
  const activityRows = rowsOf(workbook.Sheets[ACTIVITY_SHEET]);
  const performanceRows = rowsOf(workbook.Sheets[PERFORMANCE_SHEET]);

  if (kpiRows.length < 2 || activityRows.length < 2 || performanceRows.length < 2) return null;

  const kpiHeader = kpiRows[0];
  const kpiMetric = headerIndex(kpiHeader, 'metric');
  const kpiValue = headerIndex(kpiHeader, 'value');
  if (kpiMetric < 0 || kpiValue < 0) return null;

  const kpis = new Map<string, number>();
  for (const row of kpiRows.slice(1)) {
    const metric = String(row[kpiMetric] ?? '').trim();
    const value = numberCell(row[kpiValue]);
    if (metric && value !== null) kpis.set(metric, value);
  }
  for (const metric of KPI_METRICS) {
    if (!kpis.has(metric)) return null;
  }

  const activityHeader = activityRows[0];
  const dayIndex = headerIndex(activityHeader, 'day');
  const maleIndex = headerIndex(activityHeader, 'maleCount');
  const femaleIndex = headerIndex(activityHeader, 'femaleCount');
  if (dayIndex < 0 || maleIndex < 0 || femaleIndex < 0) return null;

  const weeklyActivity: WeeklyActivityPoint[] = [];
  for (const row of activityRows.slice(1)) {
    const day = String(row[dayIndex] ?? '').trim().toLowerCase();
    const maleCount = numberCell(row[maleIndex]);
    const femaleCount = numberCell(row[femaleIndex]);
    if (!ACTIVITY_DAYS.includes(day) || maleCount === null || femaleCount === null) return null;
    weeklyActivity.push({ day, maleCount, femaleCount });
  }
  if (weeklyActivity.length === 0) return null;

  const performanceHeader = performanceRows[0];
  const performanceMetric = headerIndex(performanceHeader, 'metric');
  const percentIndex = headerIndex(performanceHeader, 'percent');
  const countIndex = headerIndex(performanceHeader, 'count');
  if (performanceMetric < 0 || percentIndex < 0 || countIndex < 0) return null;

  const performance = new Map<string, { percent: number; count: number }>();
  for (const row of performanceRows.slice(1)) {
    const metric = String(row[performanceMetric] ?? '').trim();
    const percent = numberCell(row[percentIndex]);
    const count = numberCell(row[countIndex]);
    if (metric && percent !== null && count !== null) performance.set(metric, { percent, count });
  }
  for (const metric of PERFORMANCE_METRICS) {
    if (!performance.has(metric)) return null;
  }

  return {
    meetingRequests: kpis.get('meetingRequests') ?? 0,
    totalStudents: kpis.get('totalStudents') ?? 0,
    earnings: {
      amount: kpis.get('earnings') ?? 0,
      changePercent: kpis.get('earningsChangePercent') ?? 0,
    },
    weeklyActivity,
    staffPerformance: performance.get('staffPerformance') ?? { percent: 0, count: 0 },
    teacherEngagement: performance.get('teacherEngagement') ?? { percent: 0, count: 0 },
  };
}

export interface SpreadsheetFeedback {
  text: string;
  isError: boolean;
}

export function useDashboardSpreadsheet(stats: DashboardStats | undefined) {
  const t = useTranslations('Dashboard.quickActions');
  const [feedback, setFeedback] = useState<SpreadsheetFeedback | null>(null);
  const [isImporting, setIsImporting] = useState(false);

  function exportWorkbook() {
    if (!stats) {
      setFeedback({ text: t('exportUnavailable'), isError: true });
      return;
    }
    const workbook = buildDashboardWorkbook(stats);
    XLSX.writeFile(workbook, `dashboard-${new Date().toISOString().slice(0, 10)}.xlsx`);
    setFeedback({ text: t('exportDone'), isError: false });
  }

  async function importWorkbook(file: File, onImported: (next: DashboardStats) => void) {
    setIsImporting(true);
    setFeedback(null);
    try {
      const buffer = await file.arrayBuffer();
      const parsed = parseDashboardWorkbook(buffer);
      if (!parsed) {
        setFeedback({ text: t('importInvalid'), isError: true });
        return;
      }
      onImported(parsed);
      setFeedback({ text: t('importDone'), isError: false });
    } catch {
      setFeedback({ text: t('importInvalid'), isError: true });
    } finally {
      setIsImporting(false);
    }
  }

  return { exportWorkbook, importWorkbook, feedback, isImporting };
}
