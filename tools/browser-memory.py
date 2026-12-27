"""Sample only this local Chrome for Testing instance and its children.
Supply the CLI daemon pid printed on open. Aggregate RSS can count shared
pages more than once. Compare like for like and retain the per-role totals.
"""
import json
import subprocess
import sys
import time

root = int(sys.argv[1])
while True:
    rows = subprocess.check_output(['ps', '-axo', 'pid=,ppid=,rss=,comm='], text=True)
    children = {}
    for row in rows.splitlines():
        pid, parent, rss, name = row.split(maxsplit=3)
        children.setdefault(int(parent), []).append((int(pid),int(rss),name))
    queue = [p for p in children.get(root, []) if 'Chrome for Testing' in p[2]]
    if not queue:
        break
    by_role = {}
    for pid, rss, name in queue:
        role = 'renderer' if 'Renderer' in name else 'gpu' if 'GPU' in name else 'other'
        by_role[role] = by_role.get(role, 0) + rss
        queue.extend(children.get(pid, []))
    print(json.dumps(dict(time=time.time(),rssKiB=sum(by_role.values()),**by_role)),flush=True)
    time.sleep(.5)
