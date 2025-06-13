import React, { createContext, useContext, useState, useCallback } from 'react';
import { Box, Typography, IconButton } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import WarningIcon from '@mui/icons-material/Warning';


const ToastContext = createContext();

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback(({ type = 'success', message, duration = 6000, action, warningSesion = false }) => {
    setToasts((prev) => {
      const isDuplicate = prev.some((toast) => toast.message === message && toast.type === type);
      if (isDuplicate) return prev;
      const id = Date.now() + Math.random();
      return [...prev, { id, type, message, duration, action, warningSesion }]; // guardamos warningSesion
    });
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ addToast, removeToast }}>
      {children}
      <Box
        sx={{
          position: 'fixed',
          top: 20,
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 1500,
          display: 'flex',
          flexDirection: 'column',
          gap: 1,
          maxWidth: '80%',
          width: 'auto',
        }}
      >
        {toasts.map(({ id, type, message, duration, action, warningSesion }) => (
          <Toast
            key={id}
            id={id}
            type={type}
            message={message}
            duration={duration}
            onClose={() => removeToast(id)}
            action={action}
            warningSesion={warningSesion}  // PASAMOS la prop aquí
          />
        ))}
      </Box>
    </ToastContext.Provider>
  );
};


const Toast = ({ id, type, message, duration, onClose, action, warningSesion }) => {
  React.useEffect(() => {
    // Solo si NO es warningSesion (no persistente) se crea el timer para auto cerrar
    if (!warningSesion) {
      const timer = setTimeout(onClose, duration);
      return () => clearTimeout(timer);
    }
  }, [duration, onClose, warningSesion]);

  const bgColor = type === 'success' ? '#1f8733' : type === 'warning' ? '#f57c00' : '#d13212';
  const Icon = type === 'success' ? CheckCircleOutlineIcon : type === 'warning' ? WarningIcon : ErrorOutlineIcon;

  return (
    <Box
      sx={{
        bgcolor: bgColor,
        color: '#fff',
        px: 3,
        py: 2,
        borderRadius: 2,
        display: 'flex',
        alignItems: 'center',
        boxShadow: 3,
        minWidth: 300,
      }}
    >
      <Icon sx={{ mr: 1 }} />
      <Box sx={{ flexGrow: 1 }}>
        <Typography variant="body1">{message}</Typography>
        {action && <Box mt={0.5}>{action}</Box>}
      </Box>
      <IconButton onClick={onClose} sx={{ color: '#fff', ml: 1 }}>
        <CloseIcon />
      </IconButton>
    </Box>
  );
};

export const useToast = () => {
    const context = useContext(ToastContext);
    if (!context) {
        throw new Error('useToast must be used within a ToastProvider');
    }
    return context.addToast;
};
