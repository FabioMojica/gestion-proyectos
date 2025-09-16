import React, { createContext, useContext, useState } from "react";

const DragContext = createContext();

export const DragProvider = ({ children }) => {
  const [dragItem, setDragItem] = useState(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  return (
    <DragContext.Provider
      value={{
        dragItem,
        setDragItem,
        position,
        setPosition,
        isDragging,
        setIsDragging,
      }}
    >
      {children}
    </DragContext.Provider>
  );
};

export const useDrag = () => useContext(DragContext);
