import React, { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { Modal } from 'react-responsive-modal';
import Select from 'react-select';
import { Button } from 'reactstrap';
import { toast } from 'react-toastify';
import Constant from '../../../Constant';

// Issues (bugs) of a project. They sync with Zoho Projects issues when the
// Issues sync is on. APIs: user/v3/project/project/issue/*.
const SEVERITIES = ['SHOWSTOPPER', 'CRITICAL', 'MAJOR', 'MINOR', 'NONE'];
const STATUSES = ['OPEN', 'IN-PROGRESS', 'DONE', 'CLOSED'];
const SIZES = [10, 25, 50, 100];
const EMPTY = {
  id: '',
  projectId: '',
  name: '',
  description: '',
  severity: 'NONE',
  classification: '',
  issueStatus: 'OPEN',
  dueDate: '',
  employees: [],
};

const call = async (path, body = {}) => {
  const token = localStorage.getItem('loged_In_auth');
  try {
    const res = await axios.post(Constant.getAPI() + 'user/v3' + path, body, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.data?.success) throw new Error(res.data?.error || 'Request failed');
    return res.data.data;
  } catch (err) {
    throw new Error(err?.response?.data?.error || err.message || 'Request failed');
  }
};

const day = (d) => (d ? String(d).slice(0, 10) : '');

const ProjectIssues = () => {
  const [projects, setProjects] = useState([]);
  const [people, setPeople] = useState([]);
  const [list, setList] = useState({ rows: [], count: 0 });
  const [filter, setFilter] = useState({
    projectId: '',
    issueStatus: '',
    severity: '',
    search: '',
  });
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const body = {
        offset: (page - 1) * size,
        limit: size,
        ...(filter.projectId ? { projectId: filter.projectId } : {}),
        ...(filter.issueStatus ? { issueStatuses: [filter.issueStatus] } : {}),
        ...(filter.severity ? { severities: [filter.severity] } : {}),
        ...(filter.search ? { search: filter.search } : {}),
      };
      setList(await call('/project/project/issue/list', body));
    } catch (e) {
      toast.error(e.message);
    }
    setLoading(false);
  }, [filter, page, size]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    call('/project/project/list', { offset: 0, limit: 1000 })
      .then((d) => setProjects(d.rows || []))
      .catch((e) => toast.error(e.message));
    axios
      .post(
        Constant.getAPI() + 'user/people/member/list',
        { offset: 0, limit: 1000 },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('loged_In_auth')}`,
          },
        }
      )
      .then((res) => setPeople(res.data?.data?.rows || []))
      .catch(() => setPeople([]));
  }, []);

  const personName = (id) => {
    const p = people.find((x) => x.id === id);
    return p ? `${p.firstName} ${p.lastName}`.trim() : '';
  };
  const options = people.map((p) => ({
    value: p.id,
    label: `${p.firstName} ${p.lastName}`.trim(),
  }));

  const openEdit = (issue) =>
    setForm({
      id: issue.id,
      projectId: issue.projectId,
      name: issue.name,
      description: issue.description || '',
      severity: issue.severity,
      classification: issue.classification || '',
      issueStatus: issue.issueStatus,
      dueDate: day(issue.dueDate),
      employees: (issue.projectIssueMembers || []).map((m) => ({
        value: m.employeeId,
        label: personName(m.employeeId) || m.employeeId,
      })),
    });

  const save = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error('Please add a name');
    if (!form.id && !form.projectId) return toast.error('Please choose a project');
    setSaving(true);
    try {
      const values = {
        name: form.name.trim(),
        description: form.description,
        severity: form.severity,
        classification: form.classification.trim() || null,
        issueStatus: form.issueStatus,
        dueDate: form.dueDate || null,
        employeeIds: form.employees.map((x) => x.value),
      };
      if (form.id) {
        await call('/project/project/issue/edit', { id: form.id, ...values });
      } else {
        await call('/project/project/issue/add', {
          projectId: form.projectId,
          ...values,
        });
      }
      toast.success('Issue saved');
      setForm(null);
      load();
    } catch (err) {
      toast.error(err.message);
    }
    setSaving(false);
  };

  const remove = async (issue) => {
    if (!window.confirm(`Delete issue "${issue.name}"?`)) return;
    try {
      await call('/project/project/issue/edit', {
        id: issue.id,
        status: 'DELETED',
      });
      toast.success('Issue deleted');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const setF = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const setFilterValue = (key) => (e) => {
    setFilter({ ...filter, [key]: e.target.value });
    setPage(1);
  };
  const pages = Math.max(1, Math.ceil(list.count / size));
  const from = list.count ? (page - 1) * size + 1 : 0;

  return (
    <div className="mt-3">
      <div className="d-flex flex-wrap align-items-center mb-3" style={{ gap: 8 }}>
        <select
          className="form-control form-control-sm"
          style={{ width: 180 }}
          value={filter.projectId}
          onChange={setFilterValue('projectId')}
        >
          <option value="">All projects</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
        <select
          className="form-control form-control-sm"
          style={{ width: 140 }}
          value={filter.issueStatus}
          onChange={setFilterValue('issueStatus')}
        >
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <select
          className="form-control form-control-sm"
          style={{ width: 150 }}
          value={filter.severity}
          onChange={setFilterValue('severity')}
        >
          <option value="">All severities</option>
          {SEVERITIES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <input
          className="form-control form-control-sm"
          style={{ width: 180 }}
          placeholder="Search"
          value={filter.search}
          onChange={setFilterValue('search')}
        />
        <Button
          size="sm"
          color="dark"
          className="ml-auto"
          onClick={() => setForm({ ...EMPTY, projectId: filter.projectId })}
        >
          + Create Issue
        </Button>
      </div>

      <div className="table-responsive">
        <table className="table table-sm text-nowrap">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Project</th>
              <th>Severity</th>
              <th>Status</th>
              <th>Due</th>
              <th>Assigned to</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {list.rows.map((i) => (
              <tr key={i.id}>
                <td>{i.issueId}</td>
                <td>{i.name}</td>
                <td>{i.project?.name}</td>
                <td>{i.severity}</td>
                <td>{i.issueStatus}</td>
                <td>{day(i.dueDate) || '—'}</td>
                <td>
                  {(i.projectIssueMembers || [])
                    .map((m) => personName(m.employeeId))
                    .filter(Boolean)
                    .join(', ') || '—'}
                </td>
                <td className="text-nowrap">
                  <Button size="sm" color="light" onClick={() => openEdit(i)}>
                    Edit
                  </Button>{' '}
                  <Button size="sm" color="danger" outline onClick={() => remove(i)}>
                    Delete
                  </Button>
                </td>
              </tr>
            ))}
            {!list.rows.length && (
              <tr>
                <td colSpan={8} className="text-muted text-center">
                  {loading ? 'Loading…' : 'No issues'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {!!list.count && (
        <div className="d-flex justify-content-between align-items-center">
          <span className="text-muted">
            Showing {from}-{Math.min(list.count, page * size)} of {list.count}
          </span>
          <div className="d-flex align-items-center" style={{ gap: 6 }}>
            <select
              className="form-control form-control-sm"
              value={size}
              onChange={(e) => {
                setSize(Number(e.target.value));
                setPage(1);
              }}
            >
              {SIZES.map((n) => (
                <option key={n} value={n}>
                  {n} / page
                </option>
              ))}
            </select>
            <Button size="sm" className="text-nowrap" disabled={page <= 1} onClick={() => setPage(page - 1)}>
              Previous
            </Button>
            <span className="text-nowrap px-1">
              {page} / {pages}
            </span>
            <Button size="sm" className="text-nowrap" disabled={page >= pages} onClick={() => setPage(page + 1)}>
              Next
            </Button>
          </div>
        </div>
      )}

      <Modal
        open={!!form}
        onClose={() => setForm(null)}
        center
        styles={{ modal: { width: 'min(520px, 92vw)', maxWidth: '92vw' } }}
      >
        {form && (
          <form onSubmit={save}>
            <h5>{form.id ? 'Edit Issue' : 'Create Issue'}</h5>
            {!form.id && (
              <div className="form-group">
                <label>Project</label>
                <select
                  className="form-control"
                  value={form.projectId}
                  onChange={setF('projectId')}
                >
                  <option value="">Select project</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div className="form-group">
              <label>Name</label>
              <input className="form-control" value={form.name} onChange={setF('name')} />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea
                className="form-control"
                rows={3}
                value={form.description}
                onChange={setF('description')}
              />
            </div>
            <div className="form-row">
              <div className="form-group col-6">
                <label>Severity</label>
                <select
                  className="form-control"
                  value={form.severity}
                  onChange={setF('severity')}
                >
                  {SEVERITIES.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div className="form-group col-6">
                <label>Status</label>
                <select
                  className="form-control"
                  value={form.issueStatus}
                  onChange={setF('issueStatus')}
                >
                  {STATUSES.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group col-6">
                <label>Classification</label>
                <input
                  className="form-control"
                  placeholder="Same name as in Zoho"
                  value={form.classification}
                  onChange={setF('classification')}
                />
              </div>
              <div className="form-group col-6">
                <label>Due date</label>
                <input
                  type="date"
                  className="form-control"
                  value={form.dueDate}
                  onChange={setF('dueDate')}
                />
              </div>
            </div>
            <div className="form-group">
              <label>Assigned to</label>
              <Select
                isMulti
                options={options}
                value={form.employees}
                onChange={(v) => setForm({ ...form, employees: v || [] })}
              />
              <small className="text-muted">
                Zoho keeps one assignee: the first one is sent.
              </small>
            </div>
            <div className="d-flex justify-content-end" style={{ gap: 8 }}>
              <Button type="button" color="light" onClick={() => setForm(null)}>
                Cancel
              </Button>
              <Button type="submit" color="dark" disabled={saving}>
                {saving ? 'Saving…' : 'Save'}
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};

export default ProjectIssues;
