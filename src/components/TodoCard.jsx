import { useDispatch } from "react-redux";
import { deleteTodo, setDueAt } from "../store/todosSlice";
import { AlertTriangle, Clock, MoreVertical } from "lucide-react";
import { formatDateTimeLocal, timeDiffWords } from "../utils/dateUtils";

function TodoCard({ todo, onContextMenu }) {
  const dispatch = useDispatch();
  const isOngoing = todo.status === "ongoing";
  const isDone = todo.status === "done";
  const now = Date.now();
  const overdue = isOngoing && todo.dueAt && now > todo.dueAt;

  const handleDueChange = (e) => {
    const val = e.target.value; // yyyy-mm-ddThh:mm (local)
    if (!val) {
      dispatch(setDueAt({ id: todo.id, dueAt: null }));
      return;
    }
    const ms = new Date(val).getTime();
    if (!isNaN(ms)) dispatch(setDueAt({ id: todo.id, dueAt: ms }));
  };

  return (
    <div
      data-card
      onContextMenu={onContextMenu}
      className={`todo-card ${isDone ? "done" : ""} ${
        isOngoing ? "ongoing" : ""
      } ${overdue ? "overdue" : ""}`}
    >
      <div className="more-vertical-icon">
        <MoreVertical />
      </div>
      <h4>{todo.title}</h4>
      {todo.description && <p>{todo.description}</p>}

      {isOngoing && (
        <div className="todo-card-due">
          <label>
            <Clock /> Due date & time
          </label>
          <input
            type="datetime-local"
            value={formatDateTimeLocal(todo.dueAt)}
            onChange={handleDueChange}
          />
          {todo.dueAt && (
            <p>
              {overdue ? (
                <span className="todo-card-due-alert">
                  <AlertTriangle /> Overdue by {timeDiffWords(now - todo.dueAt)}{" "}
                </span>
              ) : (
                <>Due in {timeDiffWords(todo.dueAt - now)}</>
              )}
            </p>
          )}
        </div>
      )}

      <div className="todo-card-footer">
        <span className="todo-card-created-at">Created {new Date(todo.createdAt).toLocaleString()}</span>
        <button onClick={() => dispatch(deleteTodo({ id: todo.id }))}>
          Delete
        </button>
      </div>
    </div>
  );
}

export default TodoCard;
