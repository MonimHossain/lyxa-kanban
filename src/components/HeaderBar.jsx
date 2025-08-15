import { useDispatch, useSelector } from "react-redux";
import { clearAll } from "../store/todosSlice";

function HeaderBar() {
  const dispatch = useDispatch();
  const total = useSelector((s) => Object.keys(s.todos.byID).length);
  const newCount = useSelector((s) => s.todos.columns.new.length);
  const ongoingCount = useSelector((s) => s.todos.columns.ongoing.length);
  const doneCount = useSelector((s) => s.todos.columns.done.length);

  return (
    <div>
      <div className="header">
        <h3>LYXA Kanban Todo</h3>
      </div>
      <div className="summary-stats">
        <span>New: {newCount}</span>
        <span>Ongoing: {ongoingCount}</span>
        <span>Done: {doneCount}</span>
        <span>Total: {newCount + ongoingCount + doneCount}</span>
      </div>
      <div className="clear-all-container">
        <button className="clear-all" onClick={() => dispatch(clearAll())}>
          Clear All
        </button>
      </div>
    </div>
  );
}

export default HeaderBar;
