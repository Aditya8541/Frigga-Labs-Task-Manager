import { useCallback, useEffect, useMemo, useState } from 'react'
import './App.css'

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'
).replace(/\/+$/, '')
const PRIORITIES = ['Low', 'Medium', 'High']
const FILTERS = ['All', 'Pending', 'Completed']

async function request(path, options = {}) {
  let response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...options.headers,
      },
    })
  } catch {
    throw new Error(
      'Could not reach the Task Manager API. Check that the backend is running and try again.',
    )
  }

  if (!response.ok) {
    let message = `Request failed (${response.status}). Please try again.`
    try {
      const body = await response.json()
      if (body.error) message = body.error
    } catch {
      // Keep the useful status-based message when the server response is not JSON.
    }
    throw new Error(message)
  }

  if (response.status === 204) return null
  return response.json()
}

async function fetchTasks() {
  const data = await request('/tasks')
  if (!Array.isArray(data)) {
    throw new Error('The server returned an unexpected task list.')
  }
  return data
}

function TaskForm({ task, onCancel, onSave, saving }) {
  const [values, setValues] = useState(() => ({
    title: task?.title ?? '',
    description: task?.description ?? '',
    priority: task?.priority ?? 'Medium',
  }))
  const [validationError, setValidationError] = useState('')

  function updateField(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    if (name === 'title' && value.trim()) setValidationError('')
  }

  async function submit(event) {
    event.preventDefault()
    if (!values.title.trim()) {
      setValidationError('Add a title before saving your task.')
      return
    }
    setValidationError('')
    await onSave({
      title: values.title.trim(),
      description: values.description.trim(),
      priority: values.priority,
    })
  }

  return (
    <form className="task-form" onSubmit={submit} noValidate>
      <div className="form-heading">
        <div>
          <p className="eyebrow">{task ? 'MAKE IT BETTER' : 'A NEW TO-DO'}</p>
          <h2>{task ? 'Edit task' : 'Add a task'}</h2>
        </div>
        {task && (
          <button
            className="icon-button close-button"
            type="button"
            onClick={onCancel}
            aria-label="Cancel editing"
          >
            ×
          </button>
        )}
      </div>

      <label className="field-label" htmlFor={task ? 'edit-title' : 'new-title'}>
        Title <span className="required-mark">*</span>
      </label>
      <input
        id={task ? 'edit-title' : 'new-title'}
        name="title"
        value={values.title}
        onChange={updateField}
        maxLength={120}
        placeholder="What needs to get done?"
        autoFocus={!task}
        aria-invalid={Boolean(validationError)}
        aria-describedby={validationError ? 'title-error' : undefined}
      />
      {validationError && (
        <p className="field-error" id="title-error" role="alert">
          {validationError}
        </p>
      )}

      <label className="field-label" htmlFor={task ? 'edit-description' : 'new-description'}>
        Description <span className="optional-label">Optional</span>
      </label>
      <textarea
        id={task ? 'edit-description' : 'new-description'}
        name="description"
        value={values.description}
        onChange={updateField}
        rows="3"
        maxLength={1000}
        placeholder="Add a few details..."
      />

      <label className="field-label" htmlFor={task ? 'edit-priority' : 'new-priority'}>
        Priority
      </label>
      <select
        id={task ? 'edit-priority' : 'new-priority'}
        name="priority"
        value={values.priority}
        onChange={updateField}
      >
        {PRIORITIES.map((priority) => (
          <option key={priority} value={priority}>
            {priority}
          </option>
        ))}
      </select>

      <div className="form-actions">
        {task && (
          <button className="button button-quiet" type="button" onClick={onCancel}>
            Cancel
          </button>
        )}
        <button className="button button-primary" type="submit" disabled={saving}>
          {saving ? 'Saving…' : task ? 'Save changes' : 'Add task'}
        </button>
      </div>
    </form>
  )
}

function TaskCard({ task, busy, onDelete, onEdit, onToggleStatus }) {
  const completed = task.status === 'Completed'

  return (
    <article className={`task-card${completed ? ' is-completed' : ''}`}>
      <button
        className={`status-toggle${completed ? ' checked' : ''}`}
        type="button"
        aria-label={`Mark "${task.title}" ${completed ? 'pending' : 'completed'}`}
        aria-pressed={completed}
        disabled={busy}
        onClick={() => onToggleStatus(task)}
      >
        {completed && <span aria-hidden="true">✓</span>}
      </button>

      <div className="task-main">
        <div className="task-title-row">
          <h3>{task.title}</h3>
          <span className={`priority-badge priority-${task.priority?.toLowerCase() || 'medium'}`}>
            <span className="priority-dot" aria-hidden="true" />
            {task.priority || 'Medium'}
          </span>
        </div>
        {task.description ? (
          <p className="task-description">{task.description}</p>
        ) : (
          <p className="task-description description-empty">No description</p>
        )}
        <div className="task-meta">
          <span className={`status-label${completed ? ' status-done' : ''}`}>
            {completed ? 'Completed' : 'Pending'}
          </span>
          {task.createdAt && (
            <span className="task-date">
              Added {new Date(task.createdAt).toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
              })}
            </span>
          )}
        </div>
      </div>

      <div className="task-actions" aria-label={`Actions for ${task.title}`}>
        <button
          className="icon-button"
          type="button"
          aria-label={`Edit ${task.title}`}
          disabled={busy}
          onClick={() => onEdit(task)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="m15.2 5.2 3.6 3.6M4 20l4.2-.9L19 8.3a2.5 2.5 0 0 0-3.6-3.6L4.6 15.5 4 20Z" />
          </svg>
        </button>
        <button
          className="icon-button delete-button"
          type="button"
          aria-label={`Delete ${task.title}`}
          disabled={busy}
          onClick={() => onDelete(task)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3" />
          </svg>
        </button>
      </div>
    </article>
  )
}

function App() {
  const [tasks, setTasks] = useState([])
  const [filter, setFilter] = useState('All')
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [notice, setNotice] = useState(null)
  const [editingTask, setEditingTask] = useState(null)
  const [saving, setSaving] = useState(false)
  const [busyTaskId, setBusyTaskId] = useState('')

  const loadTasks = useCallback(async () => {
    try {
      setTasks(await fetchTasks())
    } catch (error) {
      setLoadError(error.message)
    } finally {
      setLoading(false)
    }
  }, [])

  function retryLoadTasks() {
    setLoading(true)
    setLoadError('')
    loadTasks()
  }

  useEffect(() => {
    let active = true
    fetchTasks()
      .then((data) => {
        if (active) setTasks(data)
      })
      .catch((error) => {
        if (active) setLoadError(error.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!notice) return undefined
    const timer = window.setTimeout(() => setNotice(null), 4200)
    return () => window.clearTimeout(timer)
  }, [notice])

  const counts = useMemo(
    () => ({
      All: tasks.length,
      Pending: tasks.filter((task) => task.status !== 'Completed').length,
      Completed: tasks.filter((task) => task.status === 'Completed').length,
    }),
    [tasks],
  )

  const visibleTasks = useMemo(
    () =>
      filter === 'All'
        ? tasks
        : tasks.filter((task) =>
            filter === 'Completed'
              ? task.status === 'Completed'
              : task.status !== 'Completed',
          ),
    [filter, tasks],
  )

  async function saveTask(values) {
    setSaving(true)
    try {
      if (editingTask) {
        const updated = await request(`/tasks/${encodeURIComponent(editingTask._id)}`, {
          method: 'PUT',
          body: JSON.stringify(values),
        })
        setTasks((current) =>
          current.map((task) => (task._id === updated._id ? updated : task)),
        )
        setEditingTask(null)
        setNotice({ type: 'success', text: 'Task updated successfully.' })
      } else {
        const created = await request('/tasks', {
          method: 'POST',
          body: JSON.stringify(values),
        })
        setTasks((current) => [created, ...current])
        setNotice({ type: 'success', text: 'Task added successfully.' })
      }
    } catch (error) {
      setNotice({ type: 'error', text: error.message })
    } finally {
      setSaving(false)
    }
  }

  async function toggleStatus(task) {
    setBusyTaskId(task._id)
    try {
      const updated = await request(`/tasks/${encodeURIComponent(task._id)}`, {
        method: 'PUT',
        body: JSON.stringify({
          status: task.status === 'Completed' ? 'Pending' : 'Completed',
        }),
      })
      setTasks((current) =>
        current.map((item) => (item._id === updated._id ? updated : item)),
      )
      setNotice({
        type: 'success',
        text: `Task marked ${updated.status.toLowerCase()}.`,
      })
    } catch (error) {
      setNotice({ type: 'error', text: error.message })
    } finally {
      setBusyTaskId('')
    }
  }

  async function deleteTask(task) {
    if (!window.confirm(`Delete "${task.title}"? This can't be undone.`)) return
    setBusyTaskId(task._id)
    try {
      await request(`/tasks/${encodeURIComponent(task._id)}`, { method: 'DELETE' })
      setTasks((current) => current.filter((item) => item._id !== task._id))
      if (editingTask?._id === task._id) setEditingTask(null)
      setNotice({ type: 'success', text: 'Task deleted.' })
    } catch (error) {
      setNotice({ type: 'error', text: error.message })
    } finally {
      setBusyTaskId('')
    }
  }

  const completedCount = counts.Completed

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="Daymark home">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 32 32">
              <path d="M8 16.5 13.2 22 24 10" />
            </svg>
          </span>
          <span>daymark</span>
        </a>
        <span className="topbar-caption">A little more focus, every day.</span>
      </header>

      <section className="workspace">
        <div className="page-intro">
          <div>
            <p className="eyebrow">YOUR SPACE TO GET THINGS DONE</p>
            <h1>Good things start with a list<span>.</span></h1>
            <p className="page-subtitle">
              Keep your priorities clear and make room for what matters.
            </p>
          </div>
          <div className="progress-card" aria-label={`${completedCount} tasks completed`}>
            <span className="progress-icon" aria-hidden="true">✦</span>
            <div>
              <strong>{completedCount}</strong>
              <span>done so far</span>
            </div>
          </div>
        </div>

        {notice && (
          <div className={`notice notice-${notice.type}`} role="status">
            <span aria-hidden="true">{notice.type === 'success' ? '✓' : '!'}</span>
            {notice.text}
            <button
              type="button"
              className="notice-dismiss"
              onClick={() => setNotice(null)}
              aria-label="Dismiss message"
            >
              ×
            </button>
          </div>
        )}

        <div className="content-grid">
          <section className="tasks-panel" aria-labelledby="tasks-heading">
            <div className="list-heading">
              <div>
                <p className="eyebrow">YOUR TASKS</p>
                <h2 id="tasks-heading">The list</h2>
              </div>
              <button
                type="button"
                className="button button-primary add-task-button"
                onClick={() => {
                  setEditingTask(null)
                  document.getElementById('new-title')?.focus()
                }}
              >
                <span aria-hidden="true">＋</span> Add task
              </button>
            </div>

            <div className="filter-tabs" role="tablist" aria-label="Filter tasks">
              {FILTERS.map((item) => (
                <button
                  type="button"
                  role="tab"
                  aria-selected={filter === item}
                  className={`filter-tab${filter === item ? ' active' : ''}`}
                  key={item}
                  onClick={() => setFilter(item)}
                >
                  {item}
                  <span className="filter-count">{counts[item]}</span>
                </button>
              ))}
            </div>

            {loading ? (
              <div className="loading-state" role="status">
                <span className="spinner" aria-hidden="true" />
                <p>Loading your tasks…</p>
              </div>
            ) : loadError ? (
              <div className="state-card error-state" role="alert">
                <span className="state-symbol" aria-hidden="true">!</span>
                <h3>We couldn’t load your tasks</h3>
                <p>{loadError}</p>
                <button type="button" className="button button-quiet" onClick={retryLoadTasks}>
                  Try again
                </button>
              </div>
            ) : visibleTasks.length === 0 ? (
              <div className="state-card empty-state">
                <span className="empty-illustration" aria-hidden="true">
                  {filter === 'Completed' ? '✧' : '☀'}
                </span>
                <h3>
                  {filter === 'All'
                    ? 'A fresh start'
                    : filter === 'Pending'
                      ? 'You’re all caught up'
                      : 'Nothing completed just yet'}
                </h3>
                <p>
                  {filter === 'All'
                    ? 'Add your first task and make today count.'
                    : filter === 'Pending'
                      ? 'Enjoy the breathing room, or add another task.'
                      : 'Finish a task and it’ll find its way here.'}
                </p>
                {filter !== 'Completed' && (
                  <button
                    type="button"
                    className="button button-primary"
                    onClick={() => document.getElementById('new-title')?.focus()}
                  >
                    Add your first task
                  </button>
                )}
              </div>
            ) : (
              <div className="task-list">
                {visibleTasks.map((task) => (
                  <TaskCard
                    key={task._id}
                    task={task}
                    busy={busyTaskId === task._id}
                    onDelete={deleteTask}
                    onEdit={setEditingTask}
                    onToggleStatus={toggleStatus}
                  />
                ))}
              </div>
            )}
          </section>

          <aside className="form-panel" aria-label={editingTask ? 'Edit task' : 'Add a task'}>
            <TaskForm
              key={editingTask?._id || 'new-task'}
              task={editingTask}
              onCancel={() => setEditingTask(null)}
              onSave={saveTask}
              saving={saving}
            />
            <div className="tip-card">
              <span className="tip-icon" aria-hidden="true">✳</span>
              <div>
                <strong>One thing at a time</strong>
                <p>Small steps add up. Pick a priority and keep moving.</p>
              </div>
            </div>
          </aside>
        </div>
      </section>

      <footer className="footer">
        <span>Make today count.</span>
        <span>Built for your everyday wins <span aria-hidden="true">✦</span></span>
      </footer>
    </main>
  )
}

export default App
