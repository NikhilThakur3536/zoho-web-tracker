import axios from 'axios';
import Constant from '../../../../Constant';

// Zoho integration APIs (WebTracker backend, owner login). All calls are POST.
const base = () => Constant.getAPI() + 'user/v3/zoho';

export const zohoCall = async (path, body = {}) => {
  const token = localStorage.getItem('loged_In_auth');
  try {
    const res = await axios.post(base() + path, body, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });
    if (!res.data?.success) {
      throw new Error(res.data?.error || res.data?.message || 'Request failed');
    }
    return res.data.data;
  } catch (err) {
    const data = err?.response?.data;
    throw new Error(
      data?.error || data?.message || err.message || 'Request failed'
    );
  }
};

export const DIRS = {
  OFF: 'Off',
  ZOHO_TO_WT: 'Zoho → WebTracker',
  WT_TO_ZOHO: 'WebTracker → Zoho',
  TWO_WAY: 'Both ways',
};
export const RULES = {
  ZOHO_WINS: 'Zoho wins',
  WT_WINS: 'WebTracker wins',
  LAST_WRITE_WINS: 'Latest change wins',
};
export const NAMES = {
  PROJECT_GROUP: 'Project groups',
  PROJECT: 'Projects',
  PROJECT_MEMBER: 'Project members',
  TASKLIST: 'Task lists',
  TASK: 'Tasks',
  ISSUE: 'Issues',
  COMMENT: 'Comments',
  ATTACHMENT: 'Task files',
  TIMELOG: 'Time logs',
};
export const LINK_TYPES = [
  'PROJECT_GROUP',
  'PROJECT',
  'PROJECT_MEMBER',
  'TASKLIST',
  'TASK',
  'ISSUE',
  'COMMENT',
  'ATTACHMENT',
  'TIMELOG',
];
export const PUSH_TYPES = [
  'PROJECT_GROUP',
  'PROJECT',
  'TASKLIST',
  'TASK',
  'ISSUE',
  'COMMENT',
];

export const when = (d) => (d ? new Date(d).toLocaleString() : '—');
