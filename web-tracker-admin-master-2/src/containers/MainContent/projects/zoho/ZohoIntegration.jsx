import React, { useCallback, useEffect, useState } from 'react';
import {
  zohoCall,
  DIRS,
  RULES,
  NAMES,
  LINK_TYPES,
  PUSH_TYPES,
  when,
} from './zohoApi';
import './zoho.css';

const TABS = {
  overview: 'Overview',
  connection: 'Connection',
  people: 'People',
  settings: 'Sync settings',
  statuses: 'Status mapping',
  push: 'Send existing',
  sync: 'Run sync',
  links: 'Linked records',
  timelogs: 'Time logs',
  synclog: 'Sync log',
};

const SIZES = [5, 10, 25, 50, 100];

// Page state for a list the screen already holds in full.
const usePaged = (items, initial = 10) => {
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(initial);
  const total = items ? items.length : 0;
  const pages = Math.max(1, Math.ceil(total / size));
  const current = Math.min(page, pages);
  return {
    rows: items ? items.slice((current - 1) * size, current * size) : [],
    total,
    page: current,
    size,
    setPage,
    setSize: (n) => {
      setSize(n);
      setPage(1);
    },
  };
};

// "Showing 1-10 of 42", page size and page buttons.
const Pager = ({ total, page, size, onPage, onSize }) => {
  if (!total) return null;
  const pages = Math.max(1, Math.ceil(total / size));
  const from = (page - 1) * size + 1;
  const to = Math.min(total, page * size);
  const nums = [];
  for (let n = Math.max(1, page - 2); n <= Math.min(pages, page + 2); n++) {
    nums.push(n);
  }
  return (
    <div className="zoho-pager">
      <span className="text-muted">
        Showing {from}-{to} of {total}
      </span>
      <div className="zoho-pager-controls">
        <select
          className="form-control form-control-sm"
          value={size}
          onChange={(e) => onSize(Number(e.target.value))}
          aria-label="Rows per page"
        >
          {SIZES.map((n) => (
            <option key={n} value={n}>
              {n} / page
            </option>
          ))}
        </select>
        <button
          type="button"
          className="btn btn-sm btn-outline-secondary"
          disabled={page <= 1}
          onClick={() => onPage(page - 1)}
        >
          Prev
        </button>
        {nums.map((n) => (
          <button
            type="button"
            key={n}
            className={`btn btn-sm ${n === page ? 'btn-dark' : 'btn-outline-secondary'}`}
            onClick={() => onPage(n)}
          >
            {n}
          </button>
        ))}
        <button
          type="button"
          className="btn btn-sm btn-outline-secondary"
          disabled={page >= pages}
          onClick={() => onPage(page + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
};

const Loading = () => <span className="text-muted">Loading…</span>;
const Pill = ({ kind = 'secondary', children }) => (
  <span className={`badge badge-${kind} bg-${kind}`}>{children}</span>
);

const Opts = ({ map, value, onChange, ...rest }) => (
  <select
    className="form-control form-control-sm"
    value={value}
    onChange={(e) => onChange(e.target.value)}
    {...rest}
  >
    {Object.entries(map).map(([k, v]) => (
      <option key={k} value={k}>
        {v}
      </option>
    ))}
  </select>
);

const ResultCard = ({ result }) => {
  const pg = usePaged(result?.actions);
  if (!result) return null;
  const entries = Object.entries(result.summary || {});
  return (
    <div className="card mb-3">
      <div className="card-body">
        <h5>{result.dryRun ? 'Preview result' : 'Sync result'}</h5>
        <div className="d-flex flex-wrap mb-2" style={{ gap: 8 }}>
          {entries.length ? (
            entries.map(([k, v]) => (
              <div
                key={k}
                className="border rounded px-3 py-2"
                style={{ minWidth: 90 }}
              >
                <b
                  className={k === 'FAILED' ? 'text-danger' : ''}
                  style={{ fontSize: 18, display: 'block' }}
                >
                  {v}
                </b>
                {k.replace(/_/g, ' ').toLowerCase()}
              </div>
            ))
          ) : (
            <span className="text-muted">
              Nothing to do. Both sides already match.
            </span>
          )}
        </div>
        {result.actions?.length > 0 && (
          <div className="table-responsive">
            <table className="table table-sm">
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Action</th>
                  <th>Record</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {pg.rows.map((a, i) => (
                  <tr key={i}>
                    <td>{NAMES[a.entityType] || a.entityType}</td>
                    <td>{a.action}</td>
                    <td className="zoho-wrap">{a.name}</td>
                    <td className="zoho-wrap">
                      {a.error ? (
                        <span className="text-danger">{a.error}</span>
                      ) : a.blocked ? (
                        <Pill kind="warning">
                          Not allowed: permission to {a.blocked} is off
                        </Pill>
                      ) : (
                        (a.fields || []).join(', ')
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <Pager
              total={pg.total}
              page={pg.page}
              size={pg.size}
              onPage={pg.setPage}
              onSize={pg.setSize}
            />
          </div>
        )}
      </div>
    </div>
  );
};

const ZohoIntegration = () => {
  const [tab, setTab] = useState('overview');
  const [status, setStatus] = useState(null);
  const [portals, setPortals] = useState(null);
  const [users, setUsers] = useState(null);
  const [settings, setSettings] = useState(null);
  const [maps, setMaps] = useState(null);
  const [overview, setOverview] = useState(null);
  const [links, setLinks] = useState(null);
  const [linkType, setLinkType] = useState('PROJECT');
  const [linkStatus, setLinkStatus] = useState('');
  const [pushList, setPushList] = useState(null);
  const [pushType, setPushType] = useState('PROJECT');
  const [picked, setPicked] = useState({});
  const [logs, setLogs] = useState(null);
  const [runs, setRuns] = useState(null);
  const [logData, setLogData] = useState(null);
  const [slType, setSlType] = useState('');
  const [slResult, setSlResult] = useState('');
  const [slRun, setSlRun] = useState('');
  const [slPage, setSlPage] = useState(1);
  const [slSize, setSlSize] = useState(25);
  const [linkPage, setLinkPage] = useState(1);
  const [linkSize, setLinkSize] = useState(25);
  const [logPage, setLogPage] = useState(1);
  const [logSize, setLogSize] = useState(25);
  const pgUsers = usePaged(users);
  const pgMaps = usePaged(maps);
  const pgPush = usePaged(pushList);
  const [result, setResult] = useState(null);
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const [region, setRegion] = useState('IN');
  const [syncType, setSyncType] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const connected = status?.connectionStatus === 'CONNECTED';
  const ready = connected && !!status?.portalId;

  const run = async (fn) => {
    setBusy(true);
    setMsg(null);
    try {
      await fn();
    } catch (e) {
      setMsg({ text: e.message, kind: 'danger' });
    }
    setBusy(false);
  };

  const loadTab = useCallback(
    async (t, extra = {}) => {
      const st = await zohoCall('/status');
      setStatus(st);
      const ok = st.connectionStatus === 'CONNECTED';
      if (!ok || !st.portalId) {
        if (t !== 'connection') setTab('connection');
        if (ok && !st.portalId) setPortals(await zohoCall('/portals'));
        return;
      }
      const lt = extra.linkType ?? linkType;
      const ls = extra.linkStatus ?? linkStatus;
      const pt = extra.pushType ?? pushType;
      const lp = extra.linkPage ?? linkPage;
      const ls2 = extra.linkSize ?? linkSize;
      const sp = extra.slPage ?? slPage;
      const ss = extra.slSize ?? slSize;
      const sty = extra.slType ?? slType;
      const sre = extra.slResult ?? slResult;
      const sru = extra.slRun ?? slRun;
      const gp = extra.logPage ?? logPage;
      const gs = extra.logSize ?? logSize;
      if (t === 'settings' || t === 'sync') setSettings(await zohoCall('/settings'));
      if (t === 'people') setUsers(await zohoCall('/users'));
      if (t === 'statuses') setMaps(await zohoCall('/status-maps'));
      if (t === 'overview') setOverview(await zohoCall('/overview'));
      if (t === 'links')
        setLinks(
          await zohoCall('/links', {
            entityType: lt,
            ...(ls ? { mapStatus: ls } : {}),
            offset: (lp - 1) * ls2,
            limit: ls2,
          })
        );
      if (t === 'push') {
        setPushList(await zohoCall('/pushable', { entityType: pt }));
        setSettings(await zohoCall('/settings'));
      }
      if (t === 'synclog') {
        setRuns(await zohoCall('/sync-runs'));
        setLogData(
          await zohoCall('/sync-log', {
            ...(sty ? { entityType: sty } : {}),
            ...(sre ? { result: sre } : {}),
            ...(sru ? { runId: sru } : {}),
            offset: (sp - 1) * ss,
            limit: ss,
          })
        );
      }
      if (t === 'timelogs') setLogs(
          await zohoCall('/time-logs', { offset: (gp - 1) * gs, limit: gs })
        );
    },
    [linkType, linkStatus, pushType, linkPage, linkSize, logPage, logSize, slPage, slSize, slType, slResult, slRun]
  );

  // First load, also handles the return from Zoho (?zoho=connected).
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    if (q.get('zoho')) {
      setMsg(
        q.get('zoho') === 'connected'
          ? { text: 'Zoho connected. Now choose the portal.', kind: 'success' }
          : {
              text:
                'Zoho connection failed: ' + (q.get('message') || 'unknown error'),
              kind: 'danger',
            }
      );
      window.history.replaceState(null, '', window.location.pathname);
    }
    setBusy(true);
    loadTab('overview')
      .catch((e) => setMsg({ text: e.message, kind: 'danger' }))
      .finally(() => setBusy(false));
    // eslint-disable-next-line
  }, []);

  const go = (t) => {
    setTab(t);
    setResult(null);
    setMsg(null);
    if (t === 'push') setPicked({});
    run(() => loadTab(t));
  };

  const reload = (t = tab, extra) => run(() => loadTab(t, extra));
  const ok = (text) => setMsg({ text, kind: 'success' });

  // ---- actions
  const connect = () =>
    run(async () => {
      const d = await zohoCall('/connect', { region });
      window.location.href = d.authUrl;
    });
  // Same data centre as the saved connection: a portal can't change data centre.
  const reconnect = () =>
    run(async () => {
      const d = await zohoCall('/connect', { region: status.region });
      window.location.href = d.authUrl;
    });
  const disconnect = () => {
    if (!window.confirm('Disconnect Zoho? Links to Zoho records are kept.'))
      return;
    run(async () => {
      await zohoCall('/disconnect');
      setSettings(null);
      setUsers(null);
      setMaps(null);
      setLogs(null);
      setStatus(await zohoCall('/status'));
      ok('Disconnected');
    });
  };
  const pickPortal = (id) =>
    run(async () => {
      await zohoCall('/portal', { portalId: id });
      setPortals(null);
      setStatus(await zohoCall('/status'));
      ok('Portal selected');
    });
  const setAutomatic = (on) =>
    run(async () => {
      setSettings(await zohoCall('/settings/automatic', { enabled: on }));
      ok(
        on
          ? 'Automatic sync is on for every data type'
          : 'Automatic sync is off'
      );
    });
  const saveSetting = (type, patch) =>
    run(async () => {
      setSettings(
        await zohoCall('/settings/update', { entityType: type, ...patch })
      );
      ok(`${NAMES[type] || type} saved`);
    });
  const saveMap = (m, localStatus, isDefaultForPush) =>
    run(async () => {
      setMaps(
        await zohoCall('/status-maps/update', {
          entityType: m.entityType,
          zohoStatusId: m.zohoStatusId,
          zohoStatusName: m.zohoStatusName,
          localStatus,
          isDefaultForPush,
        })
      );
      ok('Status mapping saved');
    });
  const sendPicked = (dry) =>
    run(async () => {
      const ids = Object.keys(picked);
      if (!ids.length) throw new Error('Tick at least one record');
      setResult(
        await zohoCall('/sync', {
          dryRun: dry,
          entityType: pushType,
          pushIds: ids,
        })
      );
      if (!dry) {
        setPicked({});
        setPushList(await zohoCall('/pushable', { entityType: pushType }));
      }
      ok(dry ? 'Preview finished. Nothing was changed.' : 'Sent. See the result below.');
    });
  const doSync = (dry) =>
    run(async () => {
      const body = { dryRun: dry };
      if (syncType) body.entityType = syncType;
      if (fromDate) body.fromDate = fromDate;
      if (toDate) body.toDate = toDate;
      setResult(await zohoCall('/sync', body));
      setSettings(await zohoCall('/settings'));
      ok(dry ? 'Preview finished. Nothing was changed.' : 'Sync finished.');
    });

  // ---- views
  const viewConnection = () => {
    const s = status;
    if (!s) return <Loading />;
    if (s.connectionStatus === 'NOT_CONNECTED' || s.connectionStatus === 'DISCONNECTED') {
      return (
        <div className="card">
          <div className="card-body">
            <h5>Connect Zoho Projects</h5>
            <p className="text-muted">
              You will be sent to Zoho to approve access, then brought back
              here. Reconnect after any permission change.
            </p>
            <div className="d-flex align-items-end" style={{ gap: 12 }}>
              <div>
                <small className="text-muted d-block">Zoho data centre</small>
                <select
                  className="form-control"
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                >
                  <option value="IN">India (zoho.in)</option>
                  <option value="AE">UAE (zoho.ae)</option>
                </select>
              </div>
              <button className="btn btn-dark" disabled={busy} onClick={connect}>
                Connect to Zoho
              </button>
            </div>
          </div>
        </div>
      );
    }
    return (
      <>
        <div className="card mb-3">
          <div className="card-body">
            <h5>
              Connection{' '}
              <Pill kind={connected ? 'success' : 'danger'}>
                {s.connectionStatus}
              </Pill>
            </h5>
            <table className="table table-sm table-borderless w-auto">
              <tbody>
                <tr>
                  <td className="text-muted">Zoho account</td>
                  <td>{s.zohoUserEmail || '—'}</td>
                </tr>
                <tr>
                  <td className="text-muted">Data centre</td>
                  <td>{s.region}</td>
                </tr>
                <tr>
                  <td className="text-muted">Portal</td>
                  <td>
                    {s.portalId ? (
                      <>
                        {s.portalName}{' '}
                        <small className="text-muted">
                          ({s.portalId}, {s.portalTimezone || ''})
                        </small>
                      </>
                    ) : (
                      <span className="text-warning">Not chosen yet</span>
                    )}
                  </td>
                </tr>
                <tr>
                  <td className="text-muted">Connected</td>
                  <td>{when(s.connectedAt)}</td>
                </tr>
                {s.lastError && (
                  <tr>
                    <td className="text-muted">Last error</td>
                    <td className="text-danger">{s.lastError}</td>
                  </tr>
                )}
              </tbody>
            </table>
            {!connected && (
              <div className="text-danger mb-2">
                The connection to Zoho stopped working. Reconnect to continue
                syncing; your links are kept.
              </div>
            )}
            <button
              className="btn btn-dark btn-sm mr-2"
              disabled={busy}
              onClick={reconnect}
            >
              Reconnect
            </button>
            <button className="btn btn-danger btn-sm" onClick={disconnect}>
              Disconnect
            </button>
          </div>
        </div>
        {!s.portalId && (
          <div className="card">
            <div className="card-body">
              <h5>Choose the Zoho portal</h5>
              <p className="text-muted">
                Once records are linked the portal can't be changed.
              </p>
              {!portals ? (
                <Loading />
              ) : portals.length ? (
                <table className="table table-sm">
                  <thead>
                    <tr>
                      <th>Portal</th>
                      <th>Time zone</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {portals.map((p) => (
                      <tr key={p.id}>
                        <td>{p.name}</td>
                        <td>{p.timezone}</td>
                        <td>
                          <button
                            className="btn btn-dark btn-sm"
                            onClick={() => pickPortal(p.id)}
                          >
                            Use this portal
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <span className="text-muted">
                  This Zoho account has no portals.
                </span>
              )}
            </div>
          </div>
        )}
        {s.portalId && (
          <div className="card">
            <div className="card-body">
              <h5>Next steps</h5>
              <p className="mb-0 text-muted">
                1. <a href="#people" onClick={(e) => { e.preventDefault(); go('people'); }}>People</a>:
                check employees matched by email. 2.{' '}
                <a href="#settings" onClick={(e) => { e.preventDefault(); go('settings'); }}>Sync settings</a>:
                turn on automatic sync. 3. Make a change on either side and
                watch it appear within a few minutes.
              </p>
            </div>
          </div>
        )}
      </>
    );
  };

  const viewPeople = () => {
    if (!users) return <Loading />;
    const matched = users.filter((u) => u.userId).length;
    return (
      <div className="card">
        <div className="card-body">
          <h5>Zoho portal users</h5>
          <p className="text-muted">
            Matched to WebTracker employees by email. {matched} of {users.length}{' '}
            matched. Zoho users on a linked project with no employee are
            invited to WebTracker automatically.
          </p>
          <div className="table-responsive">
            <table className="table table-sm">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Active in Zoho</th>
                  <th>Employee match</th>
                </tr>
              </thead>
              <tbody>
                {pgUsers.rows.map((u, i) => (
                  <tr key={u.id || i}>
                    <td>{u.fullName}</td>
                    <td>{u.email}</td>
                    <td>{u.isActive ? 'Yes' : 'No'}</td>
                    <td>
                      {u.userId ? (
                        <Pill kind="success">{u.matchType || 'MATCHED'}</Pill>
                      ) : (
                        <Pill kind="warning">No match</Pill>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pager
              total={pgUsers.total}
              page={pgUsers.page}
              size={pgUsers.size}
              onPage={pgUsers.setPage}
              onSize={pgUsers.setSize}
            />
        </div>
      </div>
    );
  };

  const viewSettings = () => {
    if (!settings) return <Loading />;
    const impl = settings.filter((s) => s.implemented);
    const allAuto =
      impl.length &&
      impl.every(
        (s) =>
          s.autoSync &&
          s.direction === 'TWO_WAY' &&
          s.allowAdd &&
          s.allowEdit &&
          s.allowRemove
      );
    const Chk = ({ s, k }) => (
      <input
        type="checkbox"
        checked={!!s[k]}
        onChange={(e) => saveSetting(s.entityType, { [k]: e.target.checked })}
      />
    );
    return (
      <>
        <div className="card mb-3">
          <div className="card-body">
            <h5>Automatic sync</h5>
            <p className="text-muted">
              {allAuto
                ? 'On: every data type goes both ways and adds, edits and removes by itself.'
                : 'Off or partly set up below.'}{' '}
              One switch sets every data type to Both ways with Add, Edit,
              Remove and Auto sync ticked, every 2 minutes. Records that
              already existed in WebTracker are still sent with Send existing.
            </p>
            <button
              className="btn btn-dark btn-sm mr-2 me-2"
              disabled={busy}
              onClick={() => setAutomatic(true)}
            >
              Turn on automatic sync
            </button>
            <button
              className="btn btn-outline-secondary btn-sm"
              disabled={busy}
              onClick={() => setAutomatic(false)}
            >
              Turn off
            </button>
          </div>
        </div>
        <div className="card">
          <div className="card-body">
            <h5>Sync settings</h5>
            <p className="text-muted">
              Nothing is added, edited or removed on either side unless the
              matching box is ticked. Changes save instantly.
            </p>
            <div className="table-responsive">
              <table className="table table-sm">
                <thead>
                  <tr>
                    <th>Data</th>
                    <th>Direction</th>
                    <th>If both changed</th>
                    <th>Add</th>
                    <th>Edit</th>
                    <th>Remove</th>
                    <th>Auto sync</th>
                    <th>Every (min)</th>
                  </tr>
                </thead>
                <tbody>
                  {impl.map((s) => (
                    <tr key={s.entityType}>
                      <td>
                        <b>{NAMES[s.entityType] || s.entityType}</b>
                        {s.lastError && (
                          <div className="text-danger small">{s.lastError}</div>
                        )}
                        <div className="text-muted small">
                          Last sync: {when(s.lastSyncedAt)}
                        </div>
                      </td>
                      <td>
                        <Opts
                          map={DIRS}
                          value={s.direction}
                          onChange={(v) =>
                            saveSetting(s.entityType, { direction: v })
                          }
                        />
                      </td>
                      <td>
                        <Opts
                          map={RULES}
                          value={s.conflictRule}
                          onChange={(v) =>
                            saveSetting(s.entityType, { conflictRule: v })
                          }
                        />
                      </td>
                      <td className="text-center"><Chk s={s} k="allowAdd" /></td>
                      <td className="text-center"><Chk s={s} k="allowEdit" /></td>
                      <td className="text-center"><Chk s={s} k="allowRemove" /></td>
                      <td className="text-center"><Chk s={s} k="autoSync" /></td>
                      <td>
                        <input
                          type="number"
                          min="1"
                          max="1440"
                          defaultValue={s.intervalMinutes}
                          key={s.entityType + s.intervalMinutes}
                          className="form-control form-control-sm"
                          style={{ width: 80 }}
                          onBlur={(e) =>
                            +e.target.value !== s.intervalMinutes &&
                            saveSetting(s.entityType, {
                              intervalMinutes: +e.target.value,
                            })
                          }
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </>
    );
  };

  const viewStatuses = () => {
    if (!maps) return <Loading />;
    const proj = ['ACTIVE', 'INACTIVE'];
    const task = ['OPEN', 'IN-PROGRESS', 'DONE', 'CLOSED'];
    return (
      <div className="card">
        <div className="card-body">
          <h5>Status mapping</h5>
          <p className="text-muted">
            How each Zoho status becomes a WebTracker status. "Used when
            sending" picks the Zoho status used for a WebTracker status.
            Statuses appear here after the first sync of projects or tasks.
          </p>
          {maps.length ? (
            <table className="table table-sm">
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Zoho status</th>
                  <th>WebTracker status</th>
                  <th>Used when sending</th>
                </tr>
              </thead>
              <tbody>
                {pgMaps.rows.map((m) => (
                  <tr key={m.entityType + m.zohoStatusId}>
                    <td>{m.entityType}</td>
                    <td>{m.zohoStatusName}</td>
                    <td>
                      <select
                        className="form-control form-control-sm"
                        value={m.localStatus}
                        onChange={(e) =>
                          saveMap(m, e.target.value, !!m.isDefaultForPush)
                        }
                      >
                        {(m.entityType === 'TASK' ? task : proj).map((v) => (
                          <option key={v}>{v}</option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <input
                        type="checkbox"
                        checked={!!m.isDefaultForPush}
                        onChange={(e) =>
                          saveMap(m, m.localStatus, e.target.checked)
                        }
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <span className="text-muted">
              No statuses seen yet. Run a sync first.
            </span>
          )}
          <Pager
              total={pgMaps.total}
              page={pgMaps.page}
              size={pgMaps.size}
              onPage={pgMaps.setPage}
              onSize={pgMaps.setSize}
            />
        </div>
      </div>
    );
  };

  const viewSync = () => {
    const types = (settings || []).filter(
      (s) => s.implemented && s.direction !== 'OFF'
    );
    return (
      <>
        <div className="card mb-3">
          <div className="card-body">
            <h5>Run a sync</h5>
            <p className="text-muted">
              Not needed when automatic sync is on. Preview shows what would
              happen and changes nothing.
            </p>
            {settings && !types.length && (
              <div className="alert alert-danger">
                Every data type is Off. Choose a direction in Sync settings
                first.
              </div>
            )}
            <div className="d-flex flex-wrap align-items-end" style={{ gap: 12 }}>
              <div>
                <small className="text-muted d-block">Data type</small>
                <select
                  className="form-control"
                  value={syncType}
                  onChange={(e) => setSyncType(e.target.value)}
                >
                  <option value="">All enabled, in order</option>
                  {types.map((s) => (
                    <option key={s.entityType} value={s.entityType}>
                      {NAMES[s.entityType] || s.entityType}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <small className="text-muted d-block">Time logs from</small>
                <input
                  type="date"
                  className="form-control"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                />
              </div>
              <div>
                <small className="text-muted d-block">to</small>
                <input
                  type="date"
                  className="form-control"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                />
              </div>
              <button
                className="btn btn-outline-secondary"
                disabled={busy}
                onClick={() => doSync(true)}
              >
                Preview
              </button>
              <button
                className="btn btn-dark"
                disabled={busy}
                onClick={() => doSync(false)}
              >
                Sync now
              </button>
            </div>
          </div>
        </div>
        <ResultCard result={result} />
      </>
    );
  };

  const viewOverview = () => {
    if (!overview) return <Loading />;
    return (
      <div className="card">
        <div className="card-body">
          <h5>Overview</h5>
          <p className="text-muted">
            Portal: <b>{overview.connection.portalName}</b> (
            {overview.connection.region}). "Linked" is how many records exist
            on both sides.
          </p>
          <div className="table-responsive">
            <table className="table table-sm">
              <thead>
                <tr>
                  <th>Data</th>
                  <th>Direction</th>
                  <th>Linked</th>
                  <th>Removed</th>
                  <th>Conflicts</th>
                  <th>Schedule</th>
                  <th>Last sync</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {overview.settings
                  .filter((s) => s.implemented)
                  .map((s) => {
                    const c = overview.counts[s.entityType] || {};
                    return (
                      <tr key={s.entityType}>
                        <td><b>{NAMES[s.entityType] || s.entityType}</b></td>
                        <td>{DIRS[s.direction]}</td>
                        <td>{c.LINKED || 0}</td>
                        <td>{(c.ZOHO_DELETED || 0) + (c.LOCAL_DELETED || 0)}</td>
                        <td>
                          {c.CONFLICT ? <Pill kind="danger">{c.CONFLICT}</Pill> : 0}
                        </td>
                        <td>
                          {s.autoSync ? `Every ${s.intervalMinutes} min` : 'Manual'}
                        </td>
                        <td className="small">{when(s.lastSyncedAt)}</td>
                        <td className="zoho-wrap">
                          {s.lastError ? (
                            <span className="text-danger small">{s.lastError}</span>
                          ) : s.lastSyncedAt ? (
                            <Pill kind="success">OK</Pill>
                          ) : (
                            <span className="text-muted small">not run</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  const viewLinks = () => (
    <div className="card">
      <div className="card-body">
        <h5>Linked records</h5>
        <p className="text-muted">
          Each row is a WebTracker record connected to a Zoho record, newest first.
        </p>
        <div className="d-flex mb-3" style={{ gap: 12 }}>
          <select
            className="form-control w-auto"
            value={linkType}
            onChange={(e) => {
              setLinkType(e.target.value);
              setLinkPage(1);
              setLinks(null);
              reload('links', { linkType: e.target.value, linkPage: 1 });
            }}
          >
            {LINK_TYPES.map((t) => (
              <option key={t} value={t}>{NAMES[t] || t}</option>
            ))}
          </select>
          <select
            className="form-control w-auto"
            value={linkStatus}
            onChange={(e) => {
              setLinkStatus(e.target.value);
              setLinkPage(1);
              setLinks(null);
              reload('links', { linkStatus: e.target.value, linkPage: 1 });
            }}
          >
            <option value="">All states</option>
            {['LINKED', 'CONFLICT', 'ZOHO_DELETED', 'LOCAL_DELETED'].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </div>
        {!links ? (
          <Loading />
        ) : links.rows.length ? (
          <div className="table-responsive">
            <table className="table table-sm">
              <thead>
                <tr>
                  <th>WebTracker record</th>
                  <th>Zoho id</th>
                  <th>State</th>
                  <th>Last synced</th>
                </tr>
              </thead>
              <tbody>
                {links.rows.map((r, i) => (
                  <tr key={i}>
                    <td className="zoho-wrap">{r.name || r.localId}</td>
                    <td className="small">{r.zohoId}</td>
                    <td>
                      <Pill
                        kind={
                          r.mapStatus === 'LINKED'
                            ? 'success'
                            : r.mapStatus === 'CONFLICT'
                            ? 'danger'
                            : 'warning'
                        }
                      >
                        {r.mapStatus}
                      </Pill>
                    </td>
                    <td className="small">{when(r.lastSyncedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <span className="text-muted">Nothing linked yet for this type.</span>
        )}
        {links && (
          <Pager
            total={links.total}
            page={linkPage}
            size={linkSize}
            onPage={(n) => {
              setLinkPage(n);
              reload('links', { linkPage: n });
            }}
            onSize={(n) => {
              setLinkSize(n);
              setLinkPage(1);
              reload('links', { linkSize: n, linkPage: 1 });
            }}
          />
        )}
      </div>
    </div>
  );

  const viewPush = () => {
    const n = Object.keys(picked).length;
    return (
      <>
        <div className="card mb-3">
          <div className="card-body">
            <h5>Send existing WebTracker records</h5>
            <p className="text-muted">
              Only records created after "WebTracker → Zoho" was turned on are
              sent automatically. Use this to send older ones: tick records,
              preview, then send. Link parents first (projects before tasks).
            </p>
            <div className="d-flex flex-wrap align-items-end mb-3" style={{ gap: 12 }}>
              <select
                className="form-control w-auto"
                value={pushType}
                onChange={(e) => {
                  setPushType(e.target.value);
                  setPicked({});
                  setPushList(null);
                  reload('push', { pushType: e.target.value });
                }}
              >
                {PUSH_TYPES.map((t) => (
                  <option key={t} value={t}>{NAMES[t] || t}</option>
                ))}
              </select>
              <button
                className="btn btn-outline-secondary"
                disabled={busy}
                onClick={() => sendPicked(true)}
              >
                Preview {n} selected
              </button>
              <button
                className="btn btn-dark"
                disabled={busy}
                onClick={() => sendPicked(false)}
              >
                Send {n} selected
              </button>
            </div>
            {!pushList ? (
              <Loading />
            ) : pushList.length ? (
              <div className="table-responsive">
                <table className="table table-sm">
                  <thead>
                    <tr>
                      <th>
                        <input
                          type="checkbox"
                          onChange={(e) =>
                            setPicked(
                              e.target.checked
                                ? Object.fromEntries(pushList.map((r) => [r.id, 1]))
                                : {}
                            )
                          }
                        />
                      </th>
                      <th>Name</th>
                      <th>Created</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pgPush.rows.map((r) => (
                      <tr key={r.id}>
                        <td>
                          <input
                            type="checkbox"
                            checked={!!picked[r.id]}
                            onChange={(e) => {
                              const next = { ...picked };
                              if (e.target.checked) next[r.id] = 1;
                              else delete next[r.id];
                              setPicked(next);
                            }}
                          />
                        </td>
                        <td>{r.name}</td>
                        <td className="small">{when(r.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <span className="text-muted">
                Every record of this type is already linked.
              </span>
            )}
            <Pager
              total={pgPush.total}
              page={pgPush.page}
              size={pgPush.size}
              onPage={pgPush.setPage}
              onSize={pgPush.setSize}
            />
          </div>
        </div>
        <ResultCard result={result} />
      </>
    );
  };

  const viewLogs = () => {
    if (!logs) return <Loading />;
    return (
      <div className="card">
        <div className="card-body">
          <h5>Time logs known to the sync</h5>
          <p className="text-muted">
            Logs sent from WebTracker and imported from Zoho, newest first.
          </p>
          {logs.rows.length ? (
            <div className="table-responsive">
              <table className="table table-sm">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Employee</th>
                    <th>Project</th>
                    <th>Task</th>
                    <th>Minutes</th>
                    <th>Billable</th>
                    <th>Approval</th>
                    <th>Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.rows.map((l, i) => (
                    <tr key={i}>
                      <td>{l.logDate}</td>
                      <td>{l.employeeName}</td>
                      <td className="zoho-wrap">{l.projectName}</td>
                      <td className="zoho-wrap">{l.taskName}</td>
                      <td>{l.minutes}</td>
                      <td>{l.isBillable ? 'Yes' : 'No'}</td>
                      <td>{l.zohoApprovalStatus}</td>
                      <td className="zoho-wrap">{l.notes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <span className="text-muted">None yet.</span>
          )}
          <Pager
            total={logs.total}
            page={logPage}
            size={logSize}
            onPage={(n) => {
              setLogPage(n);
              reload('timelogs', { logPage: n });
            }}
            onSize={(n) => {
              setLogSize(n);
              setLogPage(1);
              reload('timelogs', { logSize: n, logPage: 1 });
            }}
          />
        </div>
      </div>
    );
  };

  const RESULT_KIND = { OK: 'success', FAILED: 'danger', BLOCKED: 'warning' };
  const filterLog = (extra) => {
    setSlPage(1);
    setLogData(null);
    reload('synclog', { slPage: 1, ...extra });
  };

  const viewSyncLog = () => {
    if (!runs || !logData) return <Loading />;
    const stat = (label, value, kind) => (
      <div className="border rounded px-3 py-2" style={{ minWidth: 130 }}>
        <b className={kind ? `text-${kind}` : ''} style={{ fontSize: 20, display: 'block' }}>
          {value}
        </b>
        {label}
      </div>
    );
    return (
      <>
        <div className="card mb-3">
          <div className="card-body">
            <h5>Sync dashboard</h5>
            <p className="text-muted">
              Every change the sync made, could not make, or was not allowed to
              make. Previews are not logged. Entries are kept for 30 days.
            </p>
            <div className="d-flex flex-wrap mb-3" style={{ gap: 8 }}>
              {stat('changes, last 24 hours', runs.last24h.ok)}
              {stat('failed, last 24 hours', runs.last24h.failed, runs.last24h.failed ? 'danger' : '')}
              {stat('blocked, last 24 hours', runs.last24h.blocked, runs.last24h.blocked ? 'warning' : '')}
              {stat('open conflicts', runs.conflicts, runs.conflicts ? 'danger' : '')}
            </div>
            <h6>Latest runs</h6>
            {runs.runs.length ? (
              <div className="table-responsive">
                <table className="table table-sm">
                  <thead>
                    <tr>
                      <th>Started</th>
                      <th>By</th>
                      <th>Entries</th>
                      <th>Failed</th>
                      <th>Blocked</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {runs.runs.map((r) => (
                      <tr key={r.runId} className={r.runId === slRun ? 'table-active' : ''}>
                        <td>{when(r.startedAt)}</td>
                        <td>{r.trigger === 'AUTO' ? 'Automatic' : 'Manual'}</td>
                        <td>{r.total}</td>
                        <td>{r.failed ? <Pill kind="danger">{r.failed}</Pill> : 0}</td>
                        <td>{r.blocked ? <Pill kind="warning">{r.blocked}</Pill> : 0}</td>
                        <td>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-secondary"
                            onClick={() => {
                              setSlRun(r.runId);
                              filterLog({ slRun: r.runId });
                            }}
                          >
                            Show entries
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <span className="text-muted">No runs logged yet.</span>
            )}
          </div>
        </div>
        <div className="card">
          <div className="card-body">
            <h5>Sync log</h5>
            <div className="d-flex flex-wrap mb-3" style={{ gap: 12 }}>
              <select
                className="form-control w-auto"
                value={slType}
                onChange={(e) => {
                  setSlType(e.target.value);
                  filterLog({ slType: e.target.value });
                }}
              >
                <option value="">All data types</option>
                {LINK_TYPES.map((t) => (
                  <option key={t} value={t}>{NAMES[t] || t}</option>
                ))}
              </select>
              <select
                className="form-control w-auto"
                value={slResult}
                onChange={(e) => {
                  setSlResult(e.target.value);
                  filterLog({ slResult: e.target.value });
                }}
              >
                <option value="">All results</option>
                <option value="OK">Done</option>
                <option value="FAILED">Failed</option>
                <option value="BLOCKED">Blocked</option>
              </select>
              {slRun && (
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => {
                    setSlRun('');
                    filterLog({ slRun: '' });
                  }}
                >
                  Clear run filter
                </button>
              )}
            </div>
            {logData.rows.length ? (
              <div className="table-responsive">
                <table className="table table-sm">
                  <thead>
                    <tr>
                      <th>Time</th>
                      <th>Data</th>
                      <th>Action</th>
                      <th>Record</th>
                      <th>Result</th>
                      <th>Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    {logData.rows.map((r) => (
                      <tr key={r.id}>
                        <td className="small">{when(r.createdAt)}</td>
                        <td>{NAMES[r.entityType] || r.entityType}</td>
                        <td className="small">{r.action}</td>
                        <td className="zoho-wrap">{r.name}</td>
                        <td>
                          <Pill kind={RESULT_KIND[r.result]}>
                            {r.result === 'OK' ? 'Done' : r.result.toLowerCase()}
                          </Pill>
                        </td>
                        <td className="zoho-wrap small">
                          {r.error ? (
                            <span className="text-danger">{r.error}</span>
                          ) : (
                            r.fields || ''
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <span className="text-muted">Nothing logged for this filter.</span>
            )}
            <Pager
              total={logData.total}
              page={slPage}
              size={slSize}
              onPage={(n) => {
                setSlPage(n);
                reload('synclog', { slPage: n });
              }}
              onSize={(n) => {
                setSlSize(n);
                setSlPage(1);
                reload('synclog', { slSize: n, slPage: 1 });
              }}
            />
          </div>
        </div>
      </>
    );
  };

  const views = {
    overview: viewOverview,
    connection: viewConnection,
    people: viewPeople,
    settings: viewSettings,
    statuses: viewStatuses,
    push: viewPush,
    sync: viewSync,
    links: viewLinks,
    timelogs: viewLogs,
    synclog: viewSyncLog,
  };

  return (
    <div className="zoho-screen">
      <ul className="nav nav-pills mb-3 flex-wrap">
        {Object.entries(TABS).map(([k, v]) => (
          <li className="nav-item" key={k}>
            <button
              type="button"
              className={`nav-link btn btn-link ${k === tab ? 'active' : ''}`}
              onClick={() => go(k)}
            >
              {v}
            </button>
          </li>
        ))}
      </ul>
      {msg && <div className={`alert alert-${msg.kind}`}>{msg.text}</div>}
      {tab !== 'connection' && !ready ? (
        status ? (
          <div className="card">
            <div className="card-body text-muted">
              Connect Zoho and choose a portal first.
            </div>
          </div>
        ) : (
          <Loading />
        )
      ) : (
        views[tab]()
      )}
    </div>
  );
};

export default ZohoIntegration;
