export const PAGE_SIZE = 12;

export function pageCountOf(total: number) {
  return Math.max(1, Math.ceil(total / PAGE_SIZE));
}

export function paginate<Item>(items: Item[], requestedPage: number) {
  const pageCount = pageCountOf(items.length);
  const page = Math.min(requestedPage, pageCount);
  const start = (page - 1) * PAGE_SIZE;
  const visible = items.slice(start, start + PAGE_SIZE);
  return { visible, page, pageCount, first: start + 1, last: start + visible.length };
}
