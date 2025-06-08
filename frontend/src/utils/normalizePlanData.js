export const normalizePlanData = (data) => {
  if (!data) return null;

  console.log("antes de normaliuzar", data, "obja", data.objectives);

  return {
    id: data?.id,
    year: data?.year,
    misionTexto: data.mission || '',
    objetivos: data.objectives?.map(obj => ({
      ...obj,
      objetivoTexto: obj.title || '',  
      indicadores: obj.indicators?.map(ind => ({
        ...ind,
        id: ind.id,
        cantidad: ind.amount || "nada",
        concepto: ind.concept || null,
      })) || [],
      programas: obj.programs?.map(prog => ({
        ...prog,
        programaTexto: prog.description || '',
        projects: prog.projects || []
      })) || []
    })) || []
  };
};
