// Employee list search: a term matches the employee's name or UID, case-insensitive.
export const matchesEmployeeSearch = (
  emp: { name?: string | null; uid?: string | null },
  term: string,
): boolean => {
  const q = term.trim().toLowerCase();
  if (!q) return true;
  return (emp.name || '').toLowerCase().includes(q) || (emp.uid || '').toLowerCase().includes(q);
};
