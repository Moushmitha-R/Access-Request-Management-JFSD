import { useState } from 'react';
import { requests } from '../api/endpoints.js';
import useFetch from '../hooks/useFetch.js';
import RequestTable from '../components/RequestTable.jsx';
import { Alert, Spinner } from '../components/ui.jsx';
import { STATUS, getId, getRequesterName, getStatus } from '../config/requestFields.js';

const FILTERS = ['ALL', ...Object.values(STATUS)];

export default function ApproverDashboard() {
  const { data, loading, error, reload } = useFetch(requests.all);
  const [filter, setFilter] = useState('ALL');
  const [busyId, setBusyId] = useState(null);
  const [message, setMessage] = useState(null); // { type, text }

  const count = (s) => (s === 'ALL' ? data.length : data.filter((r) => getStatus(r) === s).length);
  const visible = filter === 'ALL' ? data : data.filter((r) => getStatus(r) === filter);

  async function decide(request, action) {
    const verb = action === 'approve' ? 'approve' : 'reject';
    if (!window.confirm(`Do you want to ${verb} the request from ${getRequesterName(request)}?`)) return;

    setBusyId(getId(request));
    setMessage(null);
    try {
      await requests[action](getId(request));
      setMessage({ type: 'success', text: `Request ${verb === 'approve' ? 'approved' : 'rejected'}.` });
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setBusyId(null);
      reload(); // always show what the database now says
    }
  }

  const renderActions = (r) =>
    getStatus(r) === STATUS.PENDING ? (
      <div className='actions'>
        <button className='btn btn-success' disabled={busyId === getId(r)} onClick={() => decide(r, 'approve')}>Approve</button>
        <button className='btn btn-danger' disabled={busyId === getId(r)} onClick={() => decide(r, 'reject')}>Reject</button>
      </div>
    ) : (
      <span className='muted'>Decided</span>
    );

  return (
    <>
      <div className='page-head'>
        <div>
          <h1>Access requests</h1>
          <p className='muted'>Review requests from all users and approve or reject them.</p>
        </div>
        <button className='btn btn-ghost' onClick={reload}>Refresh</button>
      </div>

      {message && <Alert type={message.type} onClose={() => setMessage(null)}>{message.text}</Alert>}

      <div className='tabs'>
        {FILTERS.map((f) => (
          <button key={f} className={`tab${filter === f ? ' active' : ''}`} onClick={() => setFilter(f)}>
            {f === 'ALL' ? 'All' : f.charAt(0) + f.slice(1).toLowerCase()} ({count(f)})
          </button>
        ))}
      </div>

      {loading ? (
        <Spinner label='Loading requests…' />
      ) : error ? (
        <Alert>{error}</Alert>
      ) : (
        <RequestTable requests={visible} showRequester renderActions={renderActions} emptyText='No requests in this view.' />
      )}
    </>
  );
}