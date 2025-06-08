import React, { useState, useEffect, useRef } from 'react';
import { Box, Typography, Divider, Paper, IconButton, Tooltip } from "@mui/material";
import UndoIcon from '@mui/icons-material/Undo';
import { LoadingButton } from '@mui/lab';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';

import AddIcon from '@mui/icons-material/Add';

import CreateMisionItemModal from './components/Mision/CreateMisionItemModal';
import MisionItem from './components/Mision/MisionItem';

import CreateTargetModal from './components/Targets/CreateTargetModal';
import DeleteTargetModal from './components/Targets/DeleteTargetModal';
import TargetItem from './components/Targets/TargetItem';

import CreateProgramModal from './components/Programs/CreateProgramModal';
import ProgramItem from './components/Programs/ProgramItem';

import CreateProjectModal from './components/Projects/CreateProjectModal';
import ProjectItem from './components/Projects/ProjectItem';

import { diffObjects } from '../../utils/diffObjects';
import { createStrategicPlan, updateStrategicPlan } from '../../api/strategicPlans';

import { confirm } from 'material-ui-confirm';

const StrategicPlanningColumnsView = ({ data, year, onDirtyChange }) => {
  const originalDataRef = useRef(null);

  const [selectedMision, setSelectedMision] = useState(data?.misionTexto || '');
  const [targets, setTargets] = useState(data?.objetivos || []);

  const [selectedTarget, setSelectedTarget] = useState(null);
  const [selectedPrograma, setSelectedPrograma] = useState(null);
  const [isModalMisionOpen, setIsModalMisionOpen] = useState(false);
  const [isTargetModalOpen, setIsTargetModalOpen] = useState(false);
  const [isDeleteTargetModalOpen, setIsDeleteTargetModalOpen] = useState(false);
  const [isProgramModalOpen, setIsProgramModalOpen] = useState(false);
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);

  useEffect(() => {
    console.log("Año seleccionado en hijo:", year);
    console.log("data en el hijo", data);
  }, [year]);


  const buildPayload = () => ({
    misionTexto: selectedMision,
    objetivos: targets.map(target => {
      console.log('Indicadores del target:', target.indicadores);
      return {
        id: target.id,
        objetivoTexto: target.objetivoTexto,
        indicadores: target.indicadores.map(ind => ({
          concept: ind.concepto,
          amount: ind.cantidad,
        })),
        programas: target.programas.map(programa => ({
          id: programa.id,
          programaTexto: programa.programaTexto,
          projects: programa.projects.map(project => ({
            id: project.id,
            nombre: project.nombre,
            descripcion: project.descripcion,
          })),
        })),
      };
    }),
  });

  const buildPayloadFromData = (data) => ({
    misionTexto: data?.misionTexto || '',
    objetivos: data?.objetivos?.map(target => ({
      id: target.id,
      objetivoTexto: target.objetivoTexto,
      indicadores: target.indicadores,
      programas: target.programas?.map(programa => ({
        id: programa.id,
        programaTexto: programa.programaTexto,
        projects: programa.projects?.map(project => ({
          id: project.id,
          nombre: project.nombre,
          descripcion: project.descripcion,
        })) || []
      })) || []
    })) || []
  });


  useEffect(() => {
    if (data) {
      originalDataRef.current = buildPayloadFromData(data);
    }
  }, [data]);


  const [saving, setSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);

  const originalMisionRef = useRef(data?.misionTexto || '');
  const originalTargetsRef = useRef(data?.objetivos || []);
  const isEqual = (a, b) => JSON.stringify(a) === JSON.stringify(b);

  useEffect(() => {
    const misionChanged = !isEqual(selectedMision, originalMisionRef.current);
    const targetsChanged = !isEqual(targets, originalTargetsRef.current);

    if (misionChanged || targetsChanged) {
      setIsDirty(true);
    } else {
      setIsDirty(false);
    }
  }, [selectedMision, targets]);

  const handleSaveStrategicPlan = async () => {
    setSaving(true);
    try {
      const currentPayload = buildPayload();

      if (!originalDataRef.current) {
        // No hay datos originales → crear nuevo plan
        await createStrategicPlan(year, currentPayload);
      } else {
        // Calcular diferencias
        const diffPayload = diffObjects(originalDataRef.current, currentPayload);

        if (!diffPayload || Object.keys(diffPayload).length === 0) {
          alert("No hay cambios para guardar");
          return;
        }

        await updateStrategicPlan(year, diffPayload);
      }

      alert("Plan estratégico guardado correctamente");
      originalDataRef.current = currentPayload;
      setIsDirty(false);
    } catch (error) {
      console.error(error);
      alert("Error al guardar el plan estratégico");
    } finally {
      setSaving(false);
    }
  };

  const handleTargetClick = (target) => {
    setSelectedTarget({ ...target, programas: target.programas || [] });
    setSelectedPrograma(null);
  };

  const handleProgramaClick = (programa) => {
    setSelectedPrograma(programa);
  };

  // MISION mmmmmmmmmmmmmmmmmmmmmmmmmmmmmm
  // añadir
  const handleAddMision = () => {
    setIsModalMisionOpen(true);
  };
  // guardar
  const handleSaveMision = (text) => {
    setSelectedMision(text);
    setIsModalMisionOpen(false);
  };
  // Eliminar misión
  const handleDeleteMision = () => setSelectedMision('');
  // Cerrar
  const handleCloseMisionModal = () => {
    setIsModalMisionOpen(false);
  };
  // mmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmm

  // OBJETIVOS oooooooooooooooooooooooooooo
  const handleAddTarget = () => {
    setIsTargetModalOpen(true);
  };
  const handleSaveTarget = (newTarget) => {
    const updatedTargets = [...targets, {
      id: targets.length + 1,
      objetivoTexto: newTarget.targetText,
      indicadores: newTarget.indicators,
      programas: []
    }];
    setTargets(updatedTargets);
    setIsTargetModalOpen(false);
  };

  useEffect(() => {
    if (targets.length === 0) {
      setSelectedTarget(null);
    } else if (!targets.some(target => target.id === selectedTarget?.id)) {
      setSelectedTarget(null);
    } else {
      const updatedTarget = targets.find(target => target.id === selectedTarget?.id);
      if (updatedTarget && JSON.stringify(updatedTarget) !== JSON.stringify(selectedTarget)) {
        setSelectedTarget({ ...updatedTarget });
      }
    }
  }, [targets]);

  const handleDeleteTarget = (targetId) => {

    setSelectedTarget(targets.find(target => target.id === targetId));
    setIsDeleteTargetModalOpen(true);
  };

  const handleCloseTargetModal = () => {
    setIsTargetModalOpen(false);
  };

  const handleEditTarget = (updatedTarget) => {
    console.log(updatedTarget);
    const updatedTargets = targets.map(target =>
      target.id === updatedTarget.id ? updatedTarget : target
    );

    setTargets(updatedTargets);

    if (selectedTarget?.id === updatedTarget.id) {
      const newSelected = updatedTargets.find(t => t.id === updatedTarget.id);
      setSelectedTarget({ ...newSelected });
    }
  };
  // oooooooooooooooooooooooooooooooooooooo

  // Programas pppppppppppppppppppppppppppp
  const handleAddProgram = () => {
    setIsProgramModalOpen(true);
  };
  const handleCloseProgramModal = () => {
    setIsProgramModalOpen(false);
  };
  const handleSaveProgram = (programText) => {
    if (selectedTarget) {
      const newProgram = {
        id: selectedTarget.programas.length + 1,
        programaTexto: programText,
        projects: []
      };

      const updatedTargets = targets.map(target =>
        target.id === selectedTarget.id
          ? {
            ...target,
            programas: [...(target.programas || []), newProgram]
          }
          : target
      );

      setTargets(updatedTargets);
      const updatedSelected = updatedTargets.find(t => t.id === selectedTarget.id);
      setSelectedTarget(updatedSelected);
      setIsProgramModalOpen(false);
    }
  };
  const handleEditProgram = (updatedProgram) => {
    if (!selectedTarget) return;

    const updatedTargets = targets.map(target => {
      if (target.id !== selectedTarget.id) return target;

      const updatedPrograms = target.programas.map(program =>
        program.id === updatedProgram.id ? updatedProgram : program
      );

      return {
        ...target,
        programas: updatedPrograms
      };
    });

    setTargets(updatedTargets);
  };
  useEffect(() => {
    if (selectedTarget && selectedPrograma) {
      const updatedTarget = targets.find(t => t.id === selectedTarget.id);
      const updatedProgram = updatedTarget?.programas.find(p => p.id === selectedPrograma.id);
      if (updatedProgram && JSON.stringify(updatedProgram) !== JSON.stringify(selectedPrograma)) {
        setSelectedPrograma(updatedProgram);
      }
    }
  }, [targets]);

  const handleDeleteProgram = (programId) => {
    if (!selectedTarget) return;

    const updatedTargets = targets.map(target => {
      if (target.id !== selectedTarget.id) return target;

      const updatedPrograms = target.programas.filter(program => program.id !== programId);

      return {
        ...target,
        programas: updatedPrograms
      };
    });

    setTargets(updatedTargets);
    setSelectedPrograma(null);
  };

  // pppppppppppppppppppppppppppppppppppppp
  // PROYECTOS ----------------------------
  const handleAddProject = () => {
    setIsProjectModalOpen(true);
  };
  const handleCloseProjectModal = () => {
    setIsProjectModalOpen(false);
  };

  const handleEditProject = (updatedProject) => {
    if (!selectedTarget || !selectedPrograma) return;

    const updatedTargets = targets.map(target => {
      if (target.id !== selectedTarget.id) return target;

      const updatedPrograms = target.programas.map(program => {
        if (program.id !== selectedPrograma.id) return program;

        const updatedProjects = program.projects.map(project =>
          project.id === updatedProject.id ? { ...project, ...updatedProject } : project
        );

        return {
          ...program,
          projects: updatedProjects
        };
      });

      return {
        ...target,
        programas: updatedPrograms
      };
    });

    setTargets(updatedTargets);

    const updatedSelectedTarget = updatedTargets.find(t => t.id === selectedTarget.id);
    const updatedSelectedProgram = updatedSelectedTarget.programas.find(p => p.id === selectedPrograma.id);

    setSelectedTarget(updatedSelectedTarget);
    setSelectedPrograma(updatedSelectedProgram);
  };

  const handleSaveProject = (project) => {
    console.log("proyecto", project)
    if (!selectedTarget || !selectedPrograma) return;

    console.log("kikiiki")

    const updatedTargets = targets.map(target => {
      console.log(target);
      if (target.id !== selectedTarget.id) return target;

      console.log(target)

      const updatedPrograms = target.programas.map(program => {
        if (program.id !== selectedPrograma.id) return program;

        const newProject = {
          id: (program.projects?.length || 0) + 1,
          ...project
        };

        console.log(newProject)

        return {
          ...program,
          projects: [...(program.projects || []), newProject]
        };
      });


      return {
        ...target,
        programas: updatedPrograms
      };
    });

    setTargets(updatedTargets);

    const updatedSelectedTarget = updatedTargets.find(t => t.id === selectedTarget.id);
    const updatedSelectedProgram = updatedSelectedTarget.programas.find(p => p.id === selectedPrograma.id);

    setSelectedTarget(updatedSelectedTarget);

    setSelectedPrograma(updatedSelectedProgram);

    setIsProjectModalOpen(false);
  };

  const handleDeleteProject = (projectId) => {
    if (!selectedTarget || !selectedPrograma) return;

    const updatedTargets = targets.map(target => {
      if (target.id !== selectedTarget.id) return target;

      const updatedPrograms = target.programas.map(program => {
        if (program.id !== selectedPrograma.id) return program;

        const filteredProjects = (program.projects || []).filter(project => project.id !== projectId);

        return {
          ...program,
          projects: filteredProjects
        };
      });

      return {
        ...target,
        programas: updatedPrograms
      };
    });

    setTargets(updatedTargets);

    const updatedSelectedTarget = updatedTargets.find(t => t.id === selectedTarget.id);
    const updatedSelectedProgram = updatedSelectedTarget.programas.find(p => p.id === selectedPrograma.id);

    setSelectedTarget(updatedSelectedTarget);
    setSelectedPrograma(updatedSelectedProgram);
  };

  // --------------------------------------

  useEffect(() => {
    const handleBeforeUnload = (event) => {
      if (isDirty) {
        event.preventDefault();
        event.returnValue = '';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [isDirty]);

  const handleDiscardChanges = () => {
    confirm({
      title: "Descartar cambios",
      description: `¿Está seguro que desea descartar todos los cambios realizados?. La acción es irreversible`,
      confirmationText: "Sí",
      cancellationText: "No",
    })
      .then((result) => {
    if (result.confirmed) {
      if (originalDataRef.current) {
        setSelectedMision(originalDataRef.current.misionTexto || '');
        setTargets(originalDataRef.current.objetivos || []);
        originalMisionRef.current = originalDataRef.current.misionTexto || '';
        originalTargetsRef.current = originalDataRef.current.objetivos || [];
      } else {
        // Cuando no hay datos originales, resetea a estado inicial vacío
        setSelectedMision('');
        setTargets([]);
        originalMisionRef.current = '';
        originalTargetsRef.current = [];
      }
      setSelectedTarget(null);
      setSelectedPrograma(null);
      setIsDirty(false);
    }
  })
  .catch(() => { });
  };

  useEffect(() => {
    if (typeof onDirtyChange === "function") {
      onDirtyChange(isDirty);
    }
  }, [isDirty]);


  return (
    <Box>
      <>
        {isDirty && (
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', mt: 2, mr: 1, gap: 1 }}>
            <Tooltip title="Tiene cambios no guardados pendientes...">
              <WarningAmberIcon
                sx={{ color: 'orange', fontSize: 20, cursor: 'default' }}
                aria-label="Advertencia: Cambios no guardados"
              />
            </Tooltip>
            <LoadingButton
              onClick={handleSaveStrategicPlan}
              loading={saving}
              variant="contained"
              color="primary"
              size="large"
              sx={{
                borderRadius: 2,
                textTransform: 'none',
                fontWeight: 'bold',
                px: 4,
                boxShadow: '0 4px 10px rgba(25, 118, 210, 0.3)',
                '&:hover': {
                  boxShadow: '0 6px 14px rgba(25, 118, 210, 0.5)',
                }
              }}
            >
              Guardar Plan Estratégico
            </LoadingButton>
            <Tooltip title="Descartar cambios no guardados">
              <IconButton onClick={handleDiscardChanges} color="error">
                <UndoIcon />
              </IconButton>
            </Tooltip>

          </Box>
        )}
        <Box sx={{
          display: 'flex',
          flexDirection: 'row',
          width: "100%",
          padding: 3,
          gap: 2,
          height: 'auto'
        }}>
          {/* Columna Misión */}
          <Paper
            sx={{
              width: "25%",
              padding: 2,
              boxShadow: 3,
              borderRadius: 2
            }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: 40 }}>
              <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                Misión
              </Typography>
              {selectedMision === '' && (
                <IconButton
                  onClick={handleAddMision}
                >
                  <AddIcon fontSize="small" />
                </IconButton>
              )}
            </Box>
            <Divider sx={{ marginBottom: 5.6 }} />
            <Divider sx={{ marginBottom: 1 }} />
            {/* Mostrar MisiónItem si hay misión seleccionada */}
            {selectedMision ? (
              <MisionItem text={selectedMision} onEdit={handleSaveMision} onDelete={handleDeleteMision} />
            ) : (
              <Typography variant="body1" color="textSecondary">
                No hay misión seleccionada
              </Typography>
            )}
          </Paper>

          <CreateMisionItemModal
            open={isModalMisionOpen}
            onClose={handleCloseMisionModal}
            onSave={handleSaveMision}
          />

          {/* Columna Objetivos */}
          <Paper sx={{ width: "25%", padding: 2, boxShadow: 3, borderRadius: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: 40 }}>
              <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                Objetivos
              </Typography>
              {selectedMision && (
                <IconButton
                  onClick={handleAddTarget}
                >
                  <AddIcon fontSize="small" />
                </IconButton>
              )}
            </Box>
            <Divider />
            <Typography
              variant="body2"
              color="textSecondary"
              sx={{
                padding: '4px',
                display: '-webkit-box',
                overflow: 'hidden',
                WebkitBoxOrient: 'vertical',
                lineHeight: 1.5,
                height: 45,
                whiteSpace: 'normal',
                wordBreak: 'break-word',
                WebkitLineClamp: 2,
              }}
            >
              {selectedMision ? `Misión: ${selectedMision}` : 'Selecciona una misión'}
            </Typography>
            <Divider sx={{ marginBottom: 1 }} />
            {targets && targets.length > 0 ? (
              <Box>
                {targets.map((target) => (
                  <TargetItem
                    key={target.id}
                    target={target}
                    onClick={() => handleTargetClick(target)}
                    onEdit={handleEditTarget}
                    onDelete={() => handleDeleteTarget(target.id)}
                  />
                ))}
              </Box>
            ) : (
              <Typography variant="body2" color="textSecondary">No hay objetivos disponibles</Typography>
            )}
          </Paper>

          <CreateTargetModal
            open={isTargetModalOpen}
            onClose={handleCloseTargetModal}
            onSave={handleSaveTarget}
          />

          <DeleteTargetModal
            open={isDeleteTargetModalOpen}
            onClose={() => setIsDeleteTargetModalOpen(false)}
            target={selectedTarget}
            onDelete={(targetId) => {
              setTargets(targets.filter(target => target.id !== targetId));
              setIsDeleteTargetModalOpen(false);
            }}
          />

          {/* Columna Programas */}
          <Paper sx={{
            width: "25%",
            padding: 2,
            boxShadow: 3,
            borderRadius: 2
          }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: 40 }}>
              <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                Programas
              </Typography>
              {selectedTarget && (
                <IconButton
                  onClick={handleAddProgram}
                >
                  <AddIcon fontSize="small" />
                </IconButton>
              )}
            </Box>
            <Divider />
            <Typography
              variant="body2"
              color="textSecondary"
              sx={{
                padding: '4px',
                display: '-webkit-box',
                overflow: 'hidden',
                WebkitBoxOrient: 'vertical',
                lineHeight: 1.5,
                height: 45,
                whiteSpace: 'normal',
                wordBreak: 'break-word',
                WebkitLineClamp: 2,
              }}
            >
              {selectedTarget ? `Objetivo seleccionado: ${selectedTarget.objetivoTexto}` : 'Selecciona un objetivo'}
            </Typography>
            <Divider sx={{ marginBottom: 1 }} />
            {selectedTarget && selectedTarget.programas?.length > 0 ? (
              <Box>
                {selectedTarget.programas.map((programa) => (
                  <ProgramItem
                    program={programa}
                    key={programa.id}
                    onClick={() => handleProgramaClick(programa)}
                    onEdit={handleEditProgram}
                    onDelete={() => handleDeleteProgram(programa.id)}
                  />
                ))}
              </Box>
            ) : (
              <Typography variant="body2" color="textSecondary">No hay programas disponibles</Typography>
            )}
          </Paper>

          <CreateProgramModal
            open={isProgramModalOpen}
            onClose={handleCloseProgramModal}
            onSave={handleSaveProgram}
          />

          {/* Columna Proyectos */}
          <Paper
            sx={{
              width: "25%",
              padding: 2,
              boxShadow: 3,
              borderRadius: 2
            }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: 40 }}>
              <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                Proyectos
              </Typography>
              {selectedTarget && selectedTarget.programas?.length > 0 && selectedPrograma ? (
                <IconButton onClick={handleAddProject}>
                  <AddIcon fontSize="small" />
                </IconButton>
              ) : null}
            </Box>
            <Divider />
            <Typography
              variant="body2"
              color="textSecondary"
              sx={{
                padding: '4px',
                display: '-webkit-box',
                overflow: 'hidden',
                WebkitBoxOrient: 'vertical',
                lineHeight: 1.5,
                height: 45,
                whiteSpace: 'normal',
                wordBreak: 'break-word',
                WebkitLineClamp: 2,
              }}
            >
              {selectedPrograma ? `Programa seleccionado: ${selectedPrograma.programaTexto}` : 'Selecciona un programa'}
            </Typography>
            <Divider sx={{ marginBottom: 1 }} />
            {selectedPrograma && selectedPrograma.projects?.length > 0 ? (
              <Box>
                {selectedPrograma.projects.map((project) => (

                  <ProjectItem
                    project={project}
                    key={project.id}
                    onEdit={handleEditProject}
                    onDelete={() => handleDeleteProject(project.id)}
                  />
                ))}
              </Box>
            ) : (
              <Typography variant="body2" color="textSecondary">No hay proyectos disponibles</Typography>
            )}
          </Paper>

          <CreateProjectModal
            open={isProjectModalOpen}
            onClose={handleCloseProjectModal}
            onSave={handleSaveProject}
          />
        </Box>
      </>
    </Box>
  );
};

export default StrategicPlanningColumnsView;
