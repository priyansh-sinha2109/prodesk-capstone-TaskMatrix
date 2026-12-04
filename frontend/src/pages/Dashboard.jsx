import { useEffect, useRef, useState } from "react";
import {
  Badge,
  Header,
  Icon,
  Modal,
  PageHeader,
  Sidebar,
} from "../components/Design.jsx";
import { request } from "../services/api.js";

import {
  Overview,
  TaskTable,
  statuses,
  tone,
} from "../components/Overview.jsx";
export default function Dashboard({ user }) {
  const [screen, setScreen] = useState("dashboard");
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [workspaces, setWorkspaces] = useState([]);
  const [workspace, setWorkspace] = useState(null);
  const [projects, setProjects] = useState([]);
  const [project, setProject] = useState(null);
  const [allTasks, setTasks] = useState([]);
  const tasks = allTasks.filter((item) => item.projectId === project?._id);
  const [list, setList] = useState(false);
  const [query, setQuery] = useState("");
  const [projectList, setProjectList] = useState(false);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const archiving = useRef(new Set());
  const currentPath = useRef("");
  const projectPath = workspace
    ? "/workspaces/" + workspace._id + "/projects"
    : "";
  const taskPath = project ? projectPath + "/" + project._id + "/tasks" : "";
  currentPath.current = projectPath;
  useEffect(() => {
    if (!modal || busy) return;
    const escape = (event) => {
      if (event.key === "Escape") setModal(null);
    };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [modal, busy]);

  useEffect(() => {
    const controller = new AbortController();
    request("/workspaces", "GET", undefined, controller.signal)
      .then(({ items }) => {
        setWorkspaces(items);
        setWorkspace(
          items.find(
            (item) => item._id === localStorage.getItem("tm.workspace"),
          ) ??
            items[0] ??
            null,
        );
        if (!items.length) setLoading(false);
      })
      .catch((problem) => {
        if (!controller.signal.aborted) {
          setError(problem.message);
          setLoading(false);
        }
      });
    return () => controller.abort();
  }, []);
  useEffect(() => {
    if (!projectPath) return;
    const controller = new AbortController();
    async function load() {
      setLoading(true);
      const { items } = await request(
        projectPath,
        "GET",
        undefined,
        controller.signal,
      );
      const lists = await Promise.all(
        items.map((item) =>
          request(
            projectPath + "/" + item._id + "/tasks",
            "GET",
            undefined,
            controller.signal,
          ),
        ),
      );
      if (controller.signal.aborted) return;
      setProjects(items);
      setProject(
        items.find((item) => item._id === localStorage.getItem("tm.project")) ??
          items[0] ??
          null,
      );
      setTasks(lists.flatMap((result) => result.items));
    }
    load()
      .catch((problem) => {
        if (!controller.signal.aborted) setError(problem.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [projectPath]);
  function selectWorkspace(item) {
    if (workspace?._id !== item._id) {
      localStorage.setItem("tm.workspace", item._id);
      setProjects([]);
      setProject(null);
      setTasks([]);
      setLoading(true);
      setWorkspace(item);
    }
    setModal(null);
  }
  function selectProject(item) {
    localStorage.setItem("tm.project", item._id);
    setProject(item);
  }
  function open(task) {
    selectProject(projects.find((item) => item._id === task.projectId));
    setModal({ kind: "details", task });
  }
  function createTask(status = "TODO") {
    const kind = project ? "task" : workspace ? "project" : "workspace";
    setModal({ kind, status });
  }
  async function save(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError("");
    try {
      if (modal.kind === "workspace") {
        const created = await request("/workspaces", "POST", values);
        setWorkspaces((items) => [...items, created]);
        selectWorkspace(created);
      } else if (modal.kind === "project") {
        const created = await request(projectPath, "POST", values);
        setProjects((items) => [...items, created]);
        selectProject(created);
      } else if (modal.task) {
        const updated = await request(taskPath + "/" + modal.task._id, "PUT", {
          ...values,
          version: modal.task.version,
        });
        setTasks((items) =>
          items.map((task) => (task._id === updated._id ? updated : task)),
        );
      } else {
        const created = await request(taskPath, "POST", values);
        setTasks((items) => [...items, created]);
      }
      setModal(null);
    } catch (problem) {
      setError(problem.message);
    } finally {
      setBusy(false);
    }
  }
  async function archive(task) {
    if (archiving.current.has(task._id)) return;
    archiving.current.add(task._id);
    const position = allTasks.findIndex((item) => item._id === task._id);
    setError("");
    setModal(null);
    setTasks((items) => items.filter((item) => item._id !== task._id));
    try {
      await request(taskPath + "/" + task._id, "DELETE");
    } catch (problem) {
      if (currentPath.current === projectPath) {
        setTasks((items) =>
          items.some((item) => item._id === task._id)
            ? items
            : [...items.slice(0, position), task, ...items.slice(position)],
        );
        setError(problem.message);
      }
    } finally {
      archiving.current.delete(task._id);
    }
  }
  async function checkout() {
    setBusy(true);
    try {
      const { url } = await request(
        "/payments/create-checkout-session",
        "POST",
      );
      window.location.assign(url);
    } catch (problem) {
      setError(problem.message);
      setBusy(false);
    }
  }

  const headings = {
    dashboard: "Dashboard",
    projects: "Projects",
    board: "Kanban board",
    backlog: "Sprints & backlog",
    analytics: "Analytics",
    team: "Team",
    settings: "Settings",
    design: "Design system",
  };
  return (
    <div className={`app-shell ${collapsed ? "sidebar-collapsed" : ""}`}>
      <Sidebar
        onWorkspace={() => {
          setMobileOpen(false);
          setModal({ kind: "switch" });
        }}
        {...{
          workspace,
          user,
          screen,
          setScreen,
          collapsed,
          setCollapsed,
          mobileOpen,
          setMobileOpen,
        }}
      />
      <div className="main-shell">
        <Header
          user={user}
          title={headings[screen]}
          openMenu={() => setMobileOpen(true)}
          onCreate={() => setModal({ kind: "create" })}
        />
        <main>
          <PageHeader
            eyebrow={screen === "board" ? project?.name : undefined}
            title={
              screen === "dashboard"
                ? "Good " +
                  (new Date().getHours() < 12
                    ? "morning"
                    : new Date().getHours() < 18
                      ? "afternoon"
                      : "evening") +
                  ", " +
                  user.displayName.split(" ")[0]
                : headings[screen]
            }
            description={
              screen === "dashboard"
                ? "Here’s what’s happening across your workspace today."
                : screen === "projects"
                  ? "Plan initiatives, track progress, and keep teams aligned."
                  : undefined
            }
            actions={
              <>
                {screen === "dashboard" && (
                  <span className="btn btn-secondary">
                    <Icon name="calendar" />
                    {new Date().toLocaleDateString(undefined, {
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                )}
                <button
                  className="btn btn-primary"
                  disabled={loading}
                  onClick={() =>
                    screen === "projects" && workspace
                      ? setModal({ kind: "project" })
                      : createTask()
                  }
                >
                  <Icon name="plus" />{" "}
                  {workspace
                    ? screen === "projects" || !project
                      ? "Create project"
                      : "Add task"
                    : "Create workspace"}
                </button>
              </>
            }
          />
          {error && <p role="alert">{error}</p>}
          {new URLSearchParams(window.location.search).get("checkout") ===
            "canceled" && <p role="status">Checkout canceled.</p>}
          {screen === "dashboard" && (
            <Overview
              tasks={allTasks}
              {...{ projects, open, checkout, busy }}
              board={() => setScreen("board")}
            />
          )}
          {screen === "projects" && (
            <>
              <div className="toolbar">
                <label className="search-field">
                  <Icon name="search" />
                  <input
                    aria-label="Search projects"
                    placeholder="Search projects..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </label>
                <div className="view-toggle">
                  {["grid", "list"].map((view, i) => (
                    <button
                      key={view}
                      aria-label={view + " view"}
                      className={projectList === Boolean(i) ? "active" : ""}
                      onClick={() => setProjectList(Boolean(i))}
                    >
                      <Icon name={view} />
                    </button>
                  ))}
                </div>
              </div>
              <section
                className={projectList ? "project-list" : "project-grid"}
              >
                {projects
                  .filter((item) =>
                    item.name.toLowerCase().includes(query.toLowerCase()),
                  )
                  .map((item) => {
                    const rows = allTasks.filter(
                      (t) => t.projectId === item._id,
                    );
                    const progress = rows.length
                      ? Math.round(
                          (100 *
                            rows.filter((t) => t.status === "DONE").length) /
                            rows.length,
                        )
                      : 0;
                    return (
                      <button
                        className="project-card"
                        key={item._id}
                        onClick={() => {
                          selectProject(item);
                          setScreen("board");
                        }}
                      >
                        <div className="project-card-head">
                          <span className="project-icon">
                            {item.name.slice(0, 2).toUpperCase()}
                          </span>
                          <Icon name="chevron" />
                        </div>
                        <h2>{item.name}</h2>
                        <p>{rows.length} tasks</p>
                        <div className="project-progress">
                          <span>
                            <b>Progress</b>
                            <em>{progress}%</em>
                          </span>
                          <div>
                            <i
                              style={{
                                width: progress + "%",
                                background: "#5654db",
                              }}
                            />
                          </div>
                        </div>
                        <div className="project-foot">
                          Created{" "}
                          {new Date(item.createdAt).toLocaleDateString()}
                        </div>
                      </button>
                    );
                  })}
                {!projects.length && <p>Create a project to organize tasks.</p>}
              </section>
            </>
          )}
          {screen === "board" && (
            <div className="board-tabs">
              <button
                className={!list ? "active" : ""}
                onClick={() => setList(false)}
              >
                <Icon name="columns" /> Board
              </button>
              <button
                className={list ? "active" : ""}
                onClick={() => setList(true)}
              >
                <Icon name="list" /> List
              </button>
              <span />
              {project && (
                <select
                  aria-label="Project"
                  value={project._id}
                  onChange={(e) =>
                    selectProject(
                      projects.find((p) => p._id === e.target.value),
                    )
                  }
                >
                  {projects.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              )}
            </div>
          )}
          {screen === "board" && list && (
            <section className="panel">
              <TaskTable {...{ tasks, open }} />
            </section>
          )}
          {screen === "board" && !list && (
            <div className="kanban">
              {Object.entries(statuses).map(([key, label], index) => {
                const column = tasks
                  .filter((task) => task.status === key)
                  .sort((a, b) => a.position - b.position);
                return (
                  <section className="kanban-column" key={key}>
                    <div className="column-head">
                      <span>
                        <i className={`status-dot s${index}`} />
                        {label}
                        <em>{column.length}</em>
                      </span>
                    </div>
                    <div className="column-cards">
                      {column.map((task) => (
                        <button
                          className="task-card"
                          key={task._id}
                          onClick={() => open(task)}
                        >
                          <div className="task-card-top">
                            <small>{task._id.slice(-6)}</small>
                            <Icon name="more" />
                          </div>
                          <h3>{task.title}</h3>
                          <div className="label-row">
                            <Badge tone={tone[key]}>{label}</Badge>
                          </div>
                          <div className="task-card-foot">
                            <small>
                              Updated{" "}
                              {new Date(task.updatedAt).toLocaleDateString()}
                            </small>
                          </div>
                        </button>
                      ))}
                      <button
                        className="add-card"
                        onClick={() => createTask(key)}
                      >
                        <Icon name="plus" /> Add task
                      </button>
                    </div>
                  </section>
                );
              })}
            </div>
          )}
          {!["board", "dashboard", "projects"].includes(screen) && (
            <section className="panel empty-state">
              <p>Planned for a later sprint.</p>
            </section>
          )}
        </main>
      </div>
      {modal?.kind === "details" && (
        <>
          <button
            className="drawer-scrim"
            aria-label="Close task"
            onClick={() => setModal(null)}
          />
          <aside
            className="task-drawer"
            role="dialog"
            aria-label="Task details"
          >
            <div className="drawer-head">
              <span>
                <Badge>{modal.task._id.slice(-6)}</Badge>
                <Badge tone={tone[modal.task.status]}>
                  {statuses[modal.task.status]}
                </Badge>
              </span>
              <button
                className="icon-btn"
                aria-label="Close details"
                onClick={() => setModal(null)}
              >
                <Icon name="x" />
              </button>
            </div>
            <h1>{modal.task.title}</h1>
            <div className="task-description">
              {modal.task.aiSummary && <><h3>AI summary</h3><p>{modal.task.aiSummary}</p></>}
              <h3>Description</h3>
              <p>{modal.task.description || "No description."}</p>
            </div>
            <div className="detail-grid">
              <span>
                <small>Reporter</small>
                <b>{user.displayName}</b>
              </span>
              <span>
                <small>Project</small>
                <b>{project.name}</b>
              </span>
              <span>
                <small>Assignee</small>
                <b>Unassigned</b>
              </span>
              <span>
                <small>Due date</small>
                <b>Not set</b>
              </span>
            </div>
            <div className="task-tabs">
              <button disabled>Comments · Unavailable</button>
              <button disabled>Activity · Unavailable</button>
            </div>
            <div className="drawer-footer">
              <button
                className="btn btn-secondary"
                onClick={() => setModal({ ...modal, kind: "archive" })}
              >
                Delete task
              </button>
              <button
                className="btn btn-primary"
                onClick={() => setModal({ ...modal, kind: "task" })}
              >
                Edit task
              </button>
            </div>
          </aside>
        </>
      )}
      {["create", "switch"].includes(modal?.kind) && (
        <Modal
          title={modal.kind === "switch" ? "Select workspace" : "Create"}
          close={() => setModal(null)}
        >
          {modal.kind === "switch" &&
            workspaces.map((item) => (
              <button
                key={item._id}
                className="btn btn-secondary"
                onClick={() => selectWorkspace(item)}
              >
                {item.name}
              </button>
            ))}
          {(modal.kind === "switch"
            ? ["workspace"]
            : ["workspace", "project", "task"]
          ).map((kind) => (
            <button
              className="btn btn-primary"
              key={kind}
              disabled={
                loading ||
                (kind === "project" && !workspace) ||
                (kind === "task" && !project)
              }
              onClick={() => setModal({ kind })}
            >
              Create {kind}
            </button>
          ))}
        </Modal>
      )}
      {modal && !["details", "create", "switch"].includes(modal.kind) && (
        <Modal
          title={
            modal.kind === "archive"
              ? "Delete task"
              : modal.task
                ? "Edit task"
                : "Create " + modal.kind
          }
          close={() => !busy && setModal(null)}
        >
          {modal.kind === "archive" ? (
            <>
              <button
                className="btn btn-secondary"
                onClick={() => setModal(null)}
              >
                Cancel
              </button>
              <p>Archive "{modal.task.title}" and remove it from this board?</p>
              <button
                className="btn btn-danger"
                onClick={() => archive(modal.task)}
              >
                Delete task
              </button>
            </>
          ) : (
            <form onSubmit={save}>
              {error && <p role="alert">{error}</p>}
              {modal.kind === "task" ? (
                <>
                  <label>
                    Task title
                    <input
                      name="title"
                      required
                      maxLength={200}
                      defaultValue={modal.task?.title}
                    />
                  </label>
                  <label>
                    Description
                    <textarea
                      name="description"
                      rows={4}
                      maxLength={4000}
                      defaultValue={modal.task?.description}
                    />
                  </label>
                  <label>
                    Status
                    <select
                      name="status"
                      defaultValue={modal.task?.status ?? modal.status}
                    >
                      {Object.entries(statuses).map(([key, label]) => (
                        <option key={key} value={key}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </label>
                </>
              ) : (
                <label>
                  Name
                  <input name="name" required maxLength={100} />
                </label>
              )}
              <div className="modal-actions">
                {modal.task && (
                  <button
                    className="btn btn-danger"
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      setModal({ kind: "archive", task: modal.task })
                    }
                  >
                    Delete task
                  </button>
                )}
                <button className="btn btn-primary" disabled={busy}>
                  {modal.task ? "Save changes" : "Create " + modal.kind}
                </button>
              </div>
            </form>
          )}
        </Modal>
      )}
    </div>
  );
}
