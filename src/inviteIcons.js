const paths = {
  nardi: 'M3 3h18v18H3zM7 7h.5M16 16h.5M7 16h.5M16 7h.5M12 12h.5',
  done: 'M4 12l5 5L20 6',
  khinkali:
    'M10 7 9 3l3 1 3-1-1 4c0 3 7 5 7 10 0 5-18 5-18 0 0-5 6-7 6-10ZM10 7h4M12 8c-1 6-6 8-4 12m5-12c0 6 5 9 3 12m-4-7v7',
  wedding: 'M5 4l12 4-1 3a6 6 0 0 1-12-4L5 4Zm1 5h10m-8 6-2 5m-3-1 6 2M18 2v3m2 0 2-2m-3 11 3 1',
  storm: 'M7 15a4 4 0 1 1 .6-7.9A5.5 5.5 0 0 1 18 8.5a3.3 3.3 0 0 1 0 6.5M13 11l-3 5h4l-3 5',
  aragats: 'M2 20 9 7l3 5 2-3 8 11ZM7 11l2 1 2-1',
  water: 'M12 2C9 7 5 10 5 14a7 7 0 1 0 14 0c0-4-4-7-7-12ZM8 14q0 3 3 4',
  paws: 'M12 12c-3 0-6 3.5-6 6 0 2 1.6 3 3.2 2.6 2-.5 3.6-.5 5.6 0C16.4 21 18 20 18 18c0-2.5-3-6-6-6ZM5 13.5a1.7 2.2 0 1 1 0-.1M9.7 8a1.8 2.5 0 1 1 0-.1M17.9 8a1.8 2.5 0 1 1 0-.1M22.4 13.5a1.7 2.2 0 1 1 0-.1',
  sevan: 'M6 3h6v5c0 2 7 2 7 7H6ZM12 6H9.5M12 9H9.5M8 15v4M16 15v4M4 19h14.5a2 2 0 0 0 2-2',
  brutents: 'M9.5 3h5M10.5 3v3.2a7.6 7.6 0 1 0 3 0V3M5.4 11.5q2.2 1.8 4.4 0t4.4 0 4.4 0M5.4 15.5q2.2 1.8 4.4 0t4.4 0 4.4 0',

}
export function inviteIcon(id, complete) {
  return `<span class="inviteIcon"><svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" stroke="currentColor" fill="none" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[complete ? 'done' : id]}"/></svg></span>`
}
