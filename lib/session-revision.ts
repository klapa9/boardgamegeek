import { createHash } from 'node:crypto';

type Row = { id: string; updatedAt: Date };
function stamps(rows: Row[]) {
  return rows.map(row => row.id + ':' + row.updatedAt.toISOString()).sort();
}
export function settingsRevision(session: Row, dates: Row[], games: Row[], questions: (Row & { options: Row[] })[]) {
  return createHash('sha256').update(JSON.stringify([
    stamps([session]), stamps(dates), stamps(games), stamps(questions), stamps(questions.flatMap(q => q.options))
  ])).digest('hex');
}
