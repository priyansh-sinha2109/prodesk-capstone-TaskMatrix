import { Badge, Icon } from "./Design.jsx";

export const statuses = {
  TODO: "To Do",
  IN_PROGRESS: "In Progress",
  IN_REVIEW: "In Review",
  DONE: "Done",
};
export const tone = {
  TODO: "gray",
  IN_PROGRESS: "blue",
  IN_REVIEW: "purple",
  DONE: "green",
};

export function TaskTable({ tasks, open }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {["Task", "Status", "Priority", "Assignee", "Due"].map((label) => (
              <th key={label}>{label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {tasks.map((task) => (
            <tr key={task._id}>
              <td>
                <button className="task-title" onClick={() => open(task)}>
                  <small>{task._id.slice(-6)}</small>
                  <b>{task.title}</b>
                </button>
              </td>
              <td>
                <Badge tone={tone[task.status]}>{statuses[task.status]}</Badge>
              </td>
              <td>—</td>
              <td>Unassigned</td>
              <td>—</td>
            </tr>
          ))}
          {!tasks.length && (
            <tr>
              <td colSpan="5">No tasks yet.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export function Overview({ tasks, projects, open, board, checkout, busy }) {
  const done = tasks.filter((task) => task.status === "DONE").length;
  const recent = [...tasks].sort(
    (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt),
  );
  const stats = [
    [
      "Open tasks",
      tasks.length - done,
      "Across your projects",
      "indigo",
      "folder",
    ],
    ["Completed", done, "Completed tasks", "green", "check"],
    ["Overdue", "—", "Due dates unavailable", "red", "clock"],
    ["Active projects", projects.length, "In this workspace", "blue", "layers"],
  ];
  return (
    <>
      <div className="stat-grid">
        {stats.map(([label, value, note, color, icon]) => (
          <div className="stat-card" key={label}>
            <span className={"stat-icon " + color}>
              <Icon name={icon} />
            </span>
            <div>
              <p>{label}</p>
              <strong>{value}</strong>
              <small>{note}</small>
            </div>
          </div>
        ))}
      </div>
      <div className="dashboard-grid">
        <section className="panel sprint-panel">
          <div className="panel-head">
            <div>
              <h2>Current sprint</h2>
              <p>No active sprint</p>
            </div>
          </div>
          <div className="sprint-content">
            <div className="donut" style={{ background: "#eaecf5" }}>
              <span>
                <strong>—</strong>
                <small>complete</small>
              </span>
            </div>
            <div className="sprint-metrics">
              <p>Sprint planning is unavailable this sprint.</p>
            </div>
          </div>
        </section>
        <section className="panel activity-panel">
          <div className="panel-head">
            <div>
              <h2>Recent activity</h2>
              <p>Latest workspace updates</p>
            </div>
          </div>
          <div className="activity-list">
            {recent.slice(0, 4).map((task) => (
              <div className="activity" key={task._id}>
                <Icon name="clock" />
                <span>
                  Updated {task.title}
                  <small>{new Date(task.updatedAt).toLocaleString()}</small>
                </span>
              </div>
            ))}
            {!recent.length && <p>No task activity yet.</p>}
          </div>
        </section>
        <section className="panel task-table-panel">
          <div className="panel-head">
            <div>
              <h2>My tasks</h2>
              <p>Your workspace tasks</p>
            </div>
            <button className="link" onClick={board}>
              View board <Icon name="chevron" />
            </button>
          </div>
          <TaskTable tasks={recent.slice(0, 5)} open={open} />
        </section>
        <section className="panel focus-panel">
          <div className="panel-head">
            <h2>Team focus</h2>
          </div>
          <p>Share of open tasks by project</p>
          {projects.slice(0, 3).map((project) => {
            const share = Math.round(
              (100 *
                tasks.filter(
                  (t) => t.projectId === project._id && t.status !== "DONE",
                ).length) /
                Math.max(1, tasks.length - done),
            );
            return (
              <div className="focus-row" key={project._id}>
                <span>{project.name}</span>
                <b>{share}%</b>
                <div>
                  <i style={{ width: share + "%", background: "#5555dd" }} />
                </div>
              </div>
            );
          })}
          {!projects.length && <p>No projects yet.</p>}
        </section>
      </div>
      <button
        className="btn btn-secondary checkout"
        disabled={busy}
        onClick={checkout}
      >
        Test checkout
      </button>
    </>
  );
}
