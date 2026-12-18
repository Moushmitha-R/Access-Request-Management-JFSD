import { REQUEST_FIELDS, getCreatedAt, getId, getRequesterName, getStatus } from '../config/requestFields.js';
import { formatDate } from '../utils/format.js';
import { StatusBadge } from './ui.jsx';

export default function RequestTable({ requests, showRequester = false, renderActions, emptyText = 'No requests found.' }) {
  if (!requests.length) return <div className='card empty muted'>{emptyText}</div>;

  return (
    <div className='card table-wrap'>
      <table>
        <thead>
          <tr>
            <th>#</th>
            {showRequester && <th>Requester</th>}
            {REQUEST_FIELDS.map((f) => <th key={f.name}>{f.label}</th>)}
            <th>Status</th>
            <th>Submitted</th>
            {renderActions && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {requests.map((r, i) => (
            <tr key={getId(r) ?? i}>
              <td>{i + 1}</td>
              {showRequester && <td>{getRequesterName(r)}</td>}
              {REQUEST_FIELDS.map((f) => <td key={f.name} className={f.type === 'textarea' ? 'wrap' : ''}>{r[f.name] ?? '—'}</td>)}
              <td><StatusBadge status={getStatus(r)} /></td>
              <td className='nowrap'>{formatDate(getCreatedAt(r))}</td>
              {renderActions && <td>{renderActions(r)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}