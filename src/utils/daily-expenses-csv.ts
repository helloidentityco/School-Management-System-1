import { CashLedgerStatementSummary } from '../lib/types';
import { getKarachiTodayIsoDate } from '../lib/payroll-utils';

function escapeCsvCell(value: string | number | undefined | null): string {
  const raw = String(value ?? '');
  if (/[",\r\n]/.test(raw)) {
    return `"${raw.replace(/"/g, '""')}"`;
  }
  return raw;
}

export function downloadDailyExpensesCsv(
  summary: CashLedgerStatementSummary,
  options: { schoolName?: string; fromDate?: string } = {}
): { fileName: string; rowCount: number } {
  const header = [
    'Date',
    'Type',
    'Description',
    'Category',
    'Note',
    'Cash In (PKR)',
    'Expense (PKR)',
    'Running Balance (PKR)',
    'Recorded By',
  ];

  const lines: string[] = [header.map(escapeCsvCell).join(',')];

  if (options.fromDate) {
    lines.push(
      [
        options.fromDate,
        'OPENING',
        'Opening / Brought Forward Balance',
        'Balance B/F',
        options.schoolName || '',
        '',
        '',
        summary.openingBalancePkr,
        'System',
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }

  for (const row of summary.rows) {
    lines.push(
      [
        row.date,
        row.type === 'CASH_IN' ? 'Cash In' : 'Expense',
        row.description,
        row.category,
        row.note ?? '',
        row.type === 'CASH_IN' ? row.amountPkr : '',
        row.type === 'EXPENSE' ? row.amountPkr : '',
        row.runningBalancePkr,
        row.recordedByName,
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }

  // Blank separator + summary footer rows
  lines.push('');
  lines.push(
    ['SUMMARY', '', 'Total Cash Added', '', '', summary.totalCashInPkr, '', '', '']
      .map(escapeCsvCell)
      .join(',')
  );
  lines.push(
    ['SUMMARY', '', 'Total Expenses', '', '', '', summary.totalExpensesPkr, '', '']
      .map(escapeCsvCell)
      .join(',')
  );
  lines.push(
    [
      'SUMMARY',
      '',
      'Closing Cash in Hand',
      '',
      '',
      '',
      '',
      summary.closingBalancePkr,
      '',
    ]
      .map(escapeCsvCell)
      .join(',')
  );

  // UTF-8 BOM for clean Excel opening
  const csvContent = `\uFEFF${lines.join('\r\n')}`;
  const today = getKarachiTodayIsoDate();
  const fileName = `identity-daily-expenses-${today}.csv`;

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 5000);

  return { fileName, rowCount: summary.rows.length };
}
