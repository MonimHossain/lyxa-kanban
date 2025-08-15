import { rectSortingStrategy, SortableContext } from "@dnd-kit/sortable";
import SortableCard from "./dnd/SortableCard";
import TodoCard from "./TodoCard";

function Column({ status, title, children, items, onCardContextMenu }) {
  return (
    <div className="kanban-column">
      <div>
        <h2>{title}</h2>
      </div>
      {children}
      <div>
        <SortableContext
          items={items.map((t) => t.id)}
          strategy={rectSortingStrategy}
        >
          {items.map((t) => (
            <SortableCard key={t.id} id={t.id}>
              <TodoCard
                todo={t}
                onContextMenu={(e) => onCardContextMenu(e, t)}
              />
            </SortableCard>
          ))}
        </SortableContext>
      </div>
    </div>
  );
}

export default Column;