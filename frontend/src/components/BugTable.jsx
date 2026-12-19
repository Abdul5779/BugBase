import Badge from './Badge';

// Presentational list of bugs. Actions are handled by the Dashboard.
export default function BugTable({ bugs, onView, onEdit, onDelete }) {
  return (
    <div className="table-wrap">
      <table className="bug-table">
        <thead>
          <tr>
            <th>Title</th>
            <th>Priority</th>
            <th>Status</th>
            <th>Created</th>
            <th className="col-actions">Actions</th>
          </tr>
        </thead>
        <tbody>
          {bugs.map((bug) => (
            <tr key={bug._id}>
              <td>
                <button type="button" className="link-btn" onClick={() => onView(bug)}>
                  {bug.title}
                </button>
                <p className="row-description">{bug.description}</p>
              </td>
              <td>
                <Badge value={bug.priority} />
              </td>
              <td>
                <Badge value={bug.status} />
              </td>
              <td className="nowrap muted">{new Date(bug.createdAt).toLocaleDateString()}</td>
              <td className="col-actions">
                <div className="row-actions">
                  <button type="button" className="btn btn-sm btn-ghost" onClick={() => onView(bug)}>
                    View
                  </button>
                  <button type="button" className="btn btn-sm btn-ghost" onClick={() => onEdit(bug)}>
                    Edit
                  </button>
                  <button type="button" className="btn btn-sm btn-danger-ghost" onClick={() => onDelete(bug)}>
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
