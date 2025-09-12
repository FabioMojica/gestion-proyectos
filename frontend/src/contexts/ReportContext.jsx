// ReportContext.js
import { createContext, useState, useContext } from 'react';

const ReportContext = createContext();

export const ReportProvider = ({ children }) => {
  const [reports, setReports] = useState([]); 

  const addToReport = (reportId, item) => {
    setReports(prev =>
      prev.map(r =>
        r.id === reportId ? { ...r, items: [...r.items, item] } : r
      )
    );
  };

  const createReport = (title) => {
    const newReport = { id: Date.now(), title, items: [] };
    setReports(prev => [...prev, newReport]);
    return newReport.id;
  };

  return (
    <ReportContext.Provider value={{ reports, addToReport, createReport }}>
      {children}
    </ReportContext.Provider>
  );
};

export const useReport = () => useContext(ReportContext);
