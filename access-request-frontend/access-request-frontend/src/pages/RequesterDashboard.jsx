import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import { requests } from '../api/endpoints.js';
import useFetch from '../hooks/useFetch.js';
import RequestTable from '../components/RequestTable.jsx';
import { Alert, Spinner } from '../components/ui.jsx';
import { STATUS, getStatus } from '../config/requestFields.js';

export default function RequesterDashboard() {
  const { user } = useAuth();
  const location = useLocation();
  const { data, loading, error, reload } = useFetch(requests.mine);

  const count = (s) => data.filter((r) => getStatus(r) === s).length;
  const hasPending = count(STATUS.PENDING) > 0;

  return (
    <>
      <div className='page-head'>
        <div>
          <h1>Welcome, {user.name || 'Requester'}</h1>
          <p className='muted'>Track the status of your access requests.</p>
        </div>
        <div className='actions'>
          <button className='btn btn-ghost' onClick={reload}>Refresh</button>
          {hasPending ? (
            <button className='btn' disabled title='You already have a pending request'>New request</button>
          ) : (
            <Link className='btn' to='/requests/new'>New request</Link>
          )}
        </div>
      </div>

      {location.state?.flash && <Alert type='success'>{location.state.flash}</Alert>}
      {hasPending && (
        <Alert type='info'>You already have a pending request. You can submit a new one after an approver decides on it.</Alert>
      )}

      {loading ? (
        <Spinner label='Loading your requests…' />
      ) : error ? (
        <Alert>{error}</Alert>
      ) : (
        <>
          <div className='tiles'>
            <div className='card tile'><div className='tile-value'>{data.length}</div><div className='tile-label'>Total</div></div>
            <div className='card tile'><div className='tile-value'>{count(STATUS.PENDING)}</div><div className='tile-label'>Pending</div></div>
            <div className='card tile'><div className='tile-value'>{count(STATUS.APPROVED)}</div><div className='tile-label'>Approved</div></div>
            <div className='card tile'><div className='tile-value'>{count(STATUS.REJECTED)}</div><div className='tile-label'>Rejected</div></div>
          </div>
          <h2>My access requests</h2>
          <RequestTable requests={data} emptyText='You have not submitted any request yet.' />
        </>
      )}
    </>
  );
}