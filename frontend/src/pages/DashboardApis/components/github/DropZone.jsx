
import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useDrag } from "../../../../contexts/DragContext";


const DropZone = () => {
  const { isDragging, dragItem, setDragItem, setIsDragging } = useDrag();

  const handleDrop = () => {
    if (dragItem) {
      console.log("Dropped widget:", dragItem);
      setDragItem(null);
      setIsDragging(false);
    }
  };

  return (
    <AnimatePresence>
      {isDragging && (
        <motion.div
          initial={{ y: "100%", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: "100%", opacity: 0 }}
          onMouseUp={handleDrop}
          style={{
            position: "fixed",
            bottom: 0,
            left: 0,
            width: "100%",
            height: 200,
            backgroundColor: "#f0f0f0",
            borderTop: "2px solid #ccc",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 999,
          }}
        >
          <p>Suéltalo aquí</p>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default DropZone;
