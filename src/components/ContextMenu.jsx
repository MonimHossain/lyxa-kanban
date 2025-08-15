import { MoveRight } from "lucide-react";

function ContextMenu({ x, y, status, onAction, onClose }) {
  const options = ["new", "ongoing", "done"].filter((s) => s !== status);
  return (
    <div
      className="context-menu"
      style={{ top: y + 4, left: x + 4 }}
      onClick={(e) => e.stopPropagation()}
    >
      {options.map((opt) => (
        <button
          key={opt}
          onClick={() => {
            onAction(opt);
            onClose();
          }}
        >
          <span>Move to {opt}</span>
          <MoveRight />
        </button>
      ))}
    </div>
  );
}

export default ContextMenu;