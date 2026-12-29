import { describe, it, expect } from 'vitest';
import { rowsToCSV } from '../src/utils/export';

describe('rowsToCSV', () => {
  it('generates CSV with header row', () => {
    const csv = rowsToCSV(['name', 'value'], [{ name: 'Alice', value: 100 }]);
    const lines = csv.split('\n');
    expect(lines[0]).toBe('name,value');
  });

  it('generates correct data row', () => {
    const csv = rowsToCSV(['name', 'value'], [{ name: 'Alice', value: 100 }]);
    const lines = csv.split('\n');
    expect(lines[1]).toBe('Alice,100');
  });

  it('handles multiple rows', () => {
    const csv = rowsToCSV(
      ['name', 'count'],
      [
        { name: 'Alice', count: 10 },
        { name: 'Bob', count: 20 },
      ]
    );
    const lines = csv.split('\n');
    expect(lines).toHaveLength(3);
  });

  it('wraps values containing commas in quotes', () => {
    const csv = rowsToCSV(['name'], [{ name: 'Smith, John' }]);
    expect(csv).toContain('"Smith, John"');
  });

  it('handles null values as empty string', () => {
    const csv = rowsToCSV(['name', 'value'], [{ name: 'Alice', value: null }]);
    expect(csv.split('\n')[1]).toBe('Alice,');
  });

  it('returns header only for empty rows', () => {
    const csv = rowsToCSV(['col1', 'col2'], []);
    expect(csv).toBe('col1,col2');
  });

  it('escapes double quotes', () => {
    const csv = rowsToCSV(['name'], [{ name: 'He said "hello"' }]);
    expect(csv).toContain('"He said ""hello"""');
  });
});
