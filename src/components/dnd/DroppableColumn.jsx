import { useDroppable } from "@dnd-kit/core";

function DroppableColumn({ id, children, className }) {
  const { setNodeRef, isOver } = useDroppable({ id });
  return (
    <div
      ref={setNodeRef}
      className={className + (isOver ? " ring-2 ring-indigo-400" : "")}
    >
      {children}
    </div>
  );
}

export default DroppableColumn;
