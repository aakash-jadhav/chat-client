/** Merge connection lists by peerId; newest establishedAt wins. */
export function mergeConnections(...lists) {
  const map = new Map();

  for (const list of lists) {
    if (!list) continue;
    for (const conn of list) {
      const existing = map.get(conn.peerId);
      if (
        !existing ||
        new Date(conn.establishedAt) > new Date(existing.establishedAt)
      ) {
        map.set(conn.peerId, conn);
      }
    }
  }

  return Array.from(map.values()).sort(
    (a, b) => new Date(b.establishedAt) - new Date(a.establishedAt)
  );
}
