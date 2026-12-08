import { createContext, useCallback, useContext, useState } from "react";
import { IconAlertCircle, IconCircleCheck, IconX } from "@tabler/icons-react";
import "./ToastProvider.css";

const ToastContext = createContext(() => {});

export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);

  const toast = useCallback((message, type = "success") => {
    const id = `${Date.now()}-${Math.random()}`;
    setItems((current) => [...current, { id, message, type }]);

    window.setTimeout(() => {
      setItems((current) => current.filter((item) => item.id !== id));
    }, 2800);
  }, []);

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="toast-stack" aria-live="polite">
        {items.map((item) => (
          <div className={`toast toast--${item.type}`} key={item.id}>
            {item.type === "success" ? (
              <IconCircleCheck size={19} />
            ) : (
              <IconAlertCircle size={19} />
            )}
            <span>{item.message}</span>
            <button
              aria-label="Dismiss notification"
              onClick={() =>
                setItems((current) => current.filter((x) => x.id !== item.id))
              }
            >
              <IconX size={16} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
