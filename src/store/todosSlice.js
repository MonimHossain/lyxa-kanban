import { arrayMove } from "@dnd-kit/sortable";
import { createSlice, nanoid } from "@reduxjs/toolkit";

const initialState = {
  byID: {},
  columns: { new: [], ongoing: [], done: [] },
};

const todosSlice = createSlice({
  name: "todos",
  initialState,
  reducers: {
    addTodo: {
      prepare: ({ title, description }) => ({
        payload: {
          id: nanoid(),
          title,
          description,
          createdAt: Date.now(),
        },
      }),
      reducer: (state, { payload }) => {
        const t = payload;
        state.byID[t.id] = t;
        state.columns.new.unshift(t.id);
      },
    },
    moveTodo: (state, { payload }) => {
      const { id, toStatus, index } = payload;
      const item = state.byID[id];
      if (!item) return;
      for (const k of ["new", "ongoing", "done"]) {
        const pos = state.columns[k].indexOf(id);
        if (pos !== -1) {
          state.columns[k].splice(pos, 1);
        }
      }
      const arr = state.columns[toStatus];
      let insertAt = index ?? (toStatus === "new" ? 0 : arr.length);
      if (insertAt < 0) insertAt = 0;
      if (insertAt > arr.length) insertAt = arr.length;
      arr.splice(insertAt, 0, id);
      item.status = toStatus;
    },
    reorderWithin: (state, { payload }) => {
      const { status, fromIndex, toIndex } = payload;
      state.columns[status] = arrayMove(
        state.columns[status],
        fromIndex,
        toIndex
      );
    },
    setDueAt: (state, { payload }) => {
      const { id, dueAt } = payload;
      const item = state.byID[id];
      if (!item) return;
      item.dueAt = dueAt;
      if (dueAt === null) item.overdueAlertShown = false;
    },
    markOverdueAlertShown: (state, { payload }) => {
      const { id } = payload;
      if (state.byID[id]) state.byID[id].overdueAlertShown = true;
    },
    deleteTodo: (state, { payload }) => {
      const { id } = payload;
      for (const k of ["new", "ongoing", "done"]) {
        const pos = state.columns[k].indexOf(id);
        if (pos !== -1) state.columns[k].splice(pos, 1);
      }
      delete state.byID[id];
    },
    clearAll: (state) => {
      state.byID = {};
      state.columns = { new: [], ongoing: [], done: [] };
    },
  },
});

export const {
  addTodo,
  moveTodo,
  reorderWithin,
  setDueAt,
  markOverdueAlertShown,
  deleteTodo,
  clearAll,
} = todosSlice.actions;

export default todosSlice.reducer;
