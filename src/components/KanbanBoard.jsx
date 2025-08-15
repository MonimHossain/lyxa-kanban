import { useDispatch, useSelector } from "react-redux";
import { useContextMenu } from "../utils/useContextMenu";
import {
  closestCorners,
  DndContext,
  DragOverlay,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  markOverdueAlertShown,
  moveTodo,
  reorderWithin,
} from "../store/todosSlice";
import DroppableColumn from "./dnd/DroppableColumn";
import Column from "./Column";
import NewTaskForm from "./NewTaskForm";
import ContextMenu from "./ContextMenu";
import { useEffect, useState } from "react";

function KanbanBoard() {
  const dispatch = useDispatch();
  const columns = useSelector((s) => s.todos.columns);
  const byID = useSelector((s) => s.todos.byID);

  const newItems = columns.new.map((id) => byID[id]).filter(Boolean);
  const ongoingItems = columns.ongoing.map((id) => byID[id]).filter(Boolean);
  const doneItems = columns.done.map((id) => byID[id]).filter(Boolean);

  // Context menu state
  const { menu, setMenu } = useContextMenu();

  const onCardContextMenu = (e, todo) => {
    e.preventDefault();
    setMenu({ x: e.clientX, y: e.clientY, id: todo.id, status: todo.status });
  };

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 100, tolerance: 5 },
    })
  );

  const [activeId, setActiveId] = useState(null);
  const [activeFrom, setActiveFrom] = useState(null);

  const allIdsByContainer = {
    new: newItems.map((t) => t.id),
    ongoing: ongoingItems.map((t) => t.id),
    done: doneItems.map((t) => t.id),
  };

  const getContainerId = (id) => {
    if (allIdsByContainer.new.includes(id)) return "new";
    if (allIdsByContainer.ongoing.includes(id)) return "ongoing";
    if (allIdsByContainer.done.includes(id)) return "done";
    return null;
  };

  function handleDragStart(event) {
    const { active } = event;
    setActiveId(active.id);
    setActiveFrom(getContainerId(active.id));
  }

  function handleDragEnd(event) {
    const { active, over } = event;
    if (!over) {
      setActiveId(null);
      return;
    }
    const overId = over.id;

    // If over a container (column), its id will be the container id; if over a card, the container is derived from that card id
    const overContainer = ["new", "ongoing", "done"].includes(overId)
      ? overId
      : getContainerId(overId);
    const fromContainer = getContainerId(active.id);

    if (!overContainer || !fromContainer) {
      setActiveId(null);
      return;
    }

    if (overContainer === fromContainer) {
      // Reorder within same column
      const arr = allIdsByContainer[fromContainer];
      const fromIndex = arr.indexOf(active.id);
      const toIndex = arr.indexOf(
        ["new", "ongoing", "done"].includes(overId) ? active.id : overId
      );
      if (fromIndex !== -1 && toIndex !== -1 && fromIndex !== toIndex) {
        dispatch(reorderWithin({ status: fromContainer, fromIndex, toIndex }));
      }
    } else {
      // Move across columns
      const targetArr = allIdsByContainer[overContainer];
      let insertAt;
      if (["new", "ongoing", "done"].includes(overId)) {
        // Dropped over empty space of container
        insertAt = overContainer === "new" ? 0 : targetArr.length;
      } else {
        // Dropped over another card -> insert at that index
        insertAt = targetArr.indexOf(overId);
        if (insertAt < 0) insertAt = targetArr.length;
      }
      dispatch(
        moveTodo({ id: active.id, toStatus: overContainer, index: insertAt })
      );
    }

    setActiveId(null);
  }

  /************** Overdue checker (alerts) **************/
  useEffect(() => {
    const iv = setInterval(() => {
      const now = Date.now();
      for (const id of columns.ongoing) {
        const t = byID[id];
        if (t?.dueAt && now > t.dueAt && !t.overdueAlertShown) {
          // Show a one-time alert when it first becomes overdue
          alert(`Task overdue: ${t.title}`);
          store.dispatch(markOverdueAlertShown({ id }));
        }
      }
    }, 15000);
    return () => clearInterval(iv);
  }, [columns.ongoing, byID]);

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="kanban-board">
        {/* NEW */}
        <DroppableColumn id="new">
          <Column
            status="new"
            title="New"
            items={newItems}
            onCardContextMenu={onCardContextMenu}
          >
            <NewTaskForm />
          </Column>
        </DroppableColumn>

        {/* ONGOING */}
        <DroppableColumn id="ongoing">
          <Column
            status="ongoing"
            title="Ongoing"
            items={ongoingItems}
            onCardContextMenu={onCardContextMenu}
          />
        </DroppableColumn>

        {/* DONE */}
        <DroppableColumn id="done">
          <Column
            status="done"
            title="Done"
            items={doneItems}
            onCardContextMenu={onCardContextMenu}
          />
        </DroppableColumn>
      </div>

      {/* Context Menu */}
      {menu && (
        <ContextMenu
          x={menu.x}
          y={menu.y}
          status={menu.status}
          onAction={(to) => {
            const index = to === "new" ? 0 : undefined; // new -> put at top, others default behavior
            dispatch(moveTodo({ id: menu.id, toStatus: to, index }));
          }}
          onClose={() => setMenu(null)}
        />
      )}

      {/* Drag overlay (while dragging) */}
      <DragOverlay>
        {activeId ? (
          <div>
            <div>{byID[activeId]?.title}</div>
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}

export default KanbanBoard;
