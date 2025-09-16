import { createContext, useContext, useState } from "react";

const ReportContext = createContext();

export const ReportProvider = ({ children }) => {
  const [currentChart, setCurrentChart] = useState(null);

  const addChartToReport = (chartData) => {
    setCurrentChart(chartData); 
  };

  return (
    <ReportContext.Provider value={{ currentChart, addChartToReport }}>
      {children}
    </ReportContext.Provider>
  );
};

export const useReport = () => useContext(ReportContext);
