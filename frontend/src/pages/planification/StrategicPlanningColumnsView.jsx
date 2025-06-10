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
import { buildPayloadFromData } from '../../utils/buildPayloadFromData';
import DeleteProgramModal from './components/Programs/DeleteProgramModal';
import { useToast } from '../../contexts/ToastContext';

const StrategicPlanningColumnsView = ({ data, year, onDirtyChange }) => {
  const originalDataRef = useRef(null);

  const [selectedMision, setSelectedMision] = useState(data?.mission || '');
  const [targets, setTargets] = useState(data?.objectives || []);

  const [selectedTarget, setSelectedTarget] = useState(null);
  const [selectedProgram, setSelectedProgram] = useState(null);
  const [isModalMisionOpen, setIsModalMisionOpen] = useState(false);
  const [isTargetModalOpen, setIsTargetModalOpen] = useState(false);
  const [isDeleteTargetModalOpen, setIsDeleteTargetModalOpen] = useState(false);
  const [isDeleteProgramModalOpen, setIsDeleteProgramModalOpen] = useState(false);
  const [isProgramModalOpen, setIsProgramModalOpen] = useState(false);
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const addToast = useToast();

  const originalMisionRef = useRef(data?.mission || '');
  const originalTargetsRef = useRef(data?.objectives || []);
  const isEqual = (a, b) => JSON.stringify(a) === JSON.stringify(b);

  useEffect(() => {
    if (data) {
      originalDataRef.current = buildPayloadFromData(data);
    }
  }, [data]);

  useEffect(() => {
    const misionChanged = !isEqual(selectedMision, originalMisionRef.current);
    const targetsChanged = !isEqual(targets, originalTargetsRef.current);

    if (misionChanged || targetsChanged) {
      setIsDirty(true);
    } else {
      setIsDirty(false);
    }
  }, [selectedMision, targets]);

  useEffect(() => {
    if (typeof onDirtyChange === "function") {
      onDirtyChange(isDirty);
    }
  }, [isDirty]);
 

  const buildPayload = () => ({
    mission: selectedMision,
    objectives: targets.map(target => {
      return {
        id: target.id,
        objectiveTitle: target.objectiveTitle,
        indicators: (target.indicators || []).map(ind => ({
          concept: ind.concept,
          amount: ind.amount,
        })),
        programs: (target.programs || []).map(program => ({
          id: program.id,
          programDescription: program.programDescription,
          operationalProjects: (program.operationalProjects || []).map(project => ({
            id: project.id,
          })),
        })),
      };
    }),
  });

  const handleSaveStrategicPlan = async () => {
    setSaving(true);
    try {
      const currentPayload = buildPayload();

      if (!originalDataRef.current) {
        await createStrategicPlan(year, currentPayload);
      } else {
        const diffPayload = diffObjects(originalDataRef.current, currentPayload);

        if (!diffPayload || Object.keys(diffPayload).length === 0) {
          addToast({ type: 'error', message: 'No hay cambios para guardar' });
          return;
        }

        await updateStrategicPlan(year, diffPayload);
      }

      addToast({ type: 'success', message: 'Plan estratégico guardado correctamente' });
      originalDataRef.current = currentPayload;
      setIsDirty(false);
    } catch (error) {
      console.error(error);
      addToast({ type: 'error', message: 'Error al guardar el plan estratégico. Intente de nuevo más tarde.' });
    } finally {
      setSaving(false);
    }
  };

  const handleTargetClick = (target) => {
    setSelectedTarget({ ...target, programas: target.programas || [] });
    setSelectedProgram(null);
  };

  const handleProgramClick = (program) => {
    setSelectedProgram(program);
  };

  // MISION mmmmmmmmmmmmmmmmmmmmmmmmmmmmmm
  const handleAddMision = () => { setIsModalMisionOpen(true); };
  const handleSaveMision = (text) => { setSelectedMision(text); setIsModalMisionOpen(false); };
  const handleDeleteMision = () => setSelectedMision('');
  const handleCloseMisionModal = () => { setIsModalMisionOpen(false);};
  // OBJETIVOS oooooooooooooooooooooooooooo
  const handleAddTarget = () => {setIsTargetModalOpen(true);};
  const handleSaveTarget = (newTarget) => {
    const updatedTargets = [...targets, {
      id: targets.length + 1,
      objectiveTitle: newTarget.targetText,
      indicators: newTarget.indicators,
      programs: []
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
    
    const updatedTargets = targets.map(target =>
      target.id === updatedTarget.id ? updatedTarget : target
    );

    setTargets(updatedTargets);

    if (selectedTarget?.id === updatedTarget.id) {
      const newSelected = updatedTargets.find(t => t.id === updatedTarget.id);
      setSelectedTarget({ ...newSelected });
    }
  };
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
        id: selectedTarget.programs.length + 1,
        programDescription: programText,
        operationalProjects: []
      };

      const updatedTargets = targets.map(target =>
        target.id === selectedTarget.id
          ? {
            ...target,
            programs: [...(target.programs || []), newProgram]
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

      const updatedPrograms = target.programs.map(program =>
        program.id === updatedProgram.id ? updatedProgram : program
      );

      return {
        ...target,
        programs: updatedPrograms
      };
    });

    setTargets(updatedTargets);
  };
  useEffect(() => {
    if (selectedTarget && selectedProgram) {
      const updatedTarget = targets.find(t => t.id === selectedTarget.id);
      const updatedProgram = updatedTarget?.programs.find(p => p.id === selectedProgram.id);
      if (updatedProgram && JSON.stringify(updatedProgram) !== JSON.stringify(selectedProgram)) {
        setSelectedProgram(updatedProgram);
      }
    }
  }, [targets]);

  const handleDeleteOpenProgramModal = (programId) => {
    if (!selectedTarget) return;

    const programToDelete = selectedTarget.programs.find(p => p.id === programId);
    if (programToDelete) {
      setSelectedProgram(programToDelete);
      setIsDeleteProgramModalOpen(true);
    }
  }
  const handleDeleteProgram = (programId) => {
    if (!selectedTarget) return;

    const updatedTargets = targets.map(target => {
      if (target.id !== selectedTarget.id) return target;

      const updatedPrograms = target.programs.filter(program => program.id !== programId);

      return {
        ...target,
        programs: updatedPrograms
      };
    });

    setTargets(updatedTargets);
    setSelectedProgram(null);
    setIsDeleteProgramModalOpen(false);
  };
  // PROYECTOS ----------------------------
  const handleAddProject = () => {
    setIsProjectModalOpen(true);
  };

  const handleCloseProjectModal = () => {
    setIsProjectModalOpen(false);
  };

  const handleEditProject = (updatedProject) => {
    if (!selectedTarget || !selectedProgram) return;

    const updatedTargets = targets.map(target => {
      if (target.id !== selectedTarget.id) return target;

      const updatedPrograms = target.programs.map(program => {
        if (program.id !== selectedProgram.id) return program;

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
        programs: updatedPrograms
      };
    });

    setTargets(updatedTargets);

    const updatedSelectedTarget = updatedTargets.find(t => t.id === selectedTarget.id);
    const updatedSelectedProgram = updatedSelectedTarget.programs.find(p => p.id === selectedProgram.id);

    setSelectedTarget(updatedSelectedTarget);
    setSelectedProgram(updatedSelectedProgram);
  };

  const handleAssignProjectToProgram = (project) => {

    if (!selectedTarget || !selectedProgram) return;

    const updatedTargets = targets.map(target => {
      if (target.id !== selectedTarget.id) return target;

      const updatedPrograms = target.programs.map(program => {
        if (program.id !== selectedProgram.id) return program;

        const newProject = {
          id: project.id,
          name: project.name,
          description: project.description,
          image_url: project.image,
        };


        return {
          ...program,
          operationalProjects: [...(program.operationalProjects || []), newProject]
        };
      });

      return {
        ...target,
        programs: updatedPrograms
      };
    });

    setTargets(updatedTargets);

    const updatedSelectedTarget = updatedTargets.find(t => t.id === selectedTarget.id);
    const updatedSelectedProgram = updatedSelectedTarget.programs.find(p => p.id === selectedProgram.id);
    setSelectedTarget(updatedSelectedTarget);
    setSelectedProgram(updatedSelectedProgram);
    setIsProjectModalOpen(false);
  };

  const handleDeleteProject = (projectId) => {
    if (!selectedTarget || !selectedProgram) return;

    const updatedTargets = targets.map(target => {
      if (target.id !== selectedTarget.id) return target;

      const updatedPrograms = target.programs.map(program => {
        if (program.id !== selectedProgram.id) return program;

        const filteredProjects = (program.projects || []).filter(project => project.id !== projectId);

        return { ...program, projects: filteredProjects };
      });

      return { ...target, programs: updatedPrograms};
    });

    setTargets(updatedTargets);

    const updatedSelectedTarget = updatedTargets.find(t => t.id === selectedTarget.id);
    const updatedSelectedProgram = updatedSelectedTarget.programs.find(p => p.id === selectedProgram.id);

    setSelectedTarget(updatedSelectedTarget);
    setSelectedProgram(updatedSelectedProgram);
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
      description: `¿Está seguro que desea descartar todos los cambios realizados?. La acción es irreversible.`,
      confirmationText: "Sí",
      cancellationText: "No",
    })
      .then((result) => {
        if (result.confirmed) {
          if (originalDataRef.current) {
            setSelectedMision(originalDataRef.current.mission || '');
            setTargets(originalDataRef.current.objectives || []);
            originalMisionRef.current = originalDataRef.current.mission || '';
            originalTargetsRef.current = originalDataRef.current.objectives || [];
          } else {
            setSelectedMision('');
            setTargets([]);
            originalMisionRef.current = '';
            originalTargetsRef.current = [];
          }
          setSelectedTarget(null);
          setSelectedProgram(null);
          setIsDirty(false);
          addToast({ type: 'success', message: 'Cambios descartados exitosamente'})
        } 
      })
      .catch(() => { });
  };

  const getAllAssignedProjectIds = (targets) => {
    const ids = new Set();
    targets.forEach(target => {
      target.programs?.forEach(program => {
        program.operationalProjects?.forEach(project => {
          ids.add(project.id);
        });
      });
    });
    return Array.from(ids);
  };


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
              {selectedTarget ? `Objetivo seleccionado: ${selectedTarget.objectiveTitle}` : 'Selecciona un objetivo'}
            </Typography>
            <Divider sx={{ marginBottom: 1 }} />
            {selectedTarget && selectedTarget.programs?.length > 0 ? (
              <Box>
                {selectedTarget.programs.map((program, index) => (
                  <ProgramItem
                    program={program}
                    key={program.id}
                    index={index + 1}
                    onClick={() => handleProgramClick(program)}
                    onEdit={handleEditProgram}
                    onDelete={() => handleDeleteOpenProgramModal(program.id)}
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

          <DeleteProgramModal
            open={isDeleteProgramModalOpen}
            onClose={() => setIsDeleteProgramModalOpen(false)}
            program={selectedProgram}
            onDelete={handleDeleteProgram}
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
              {selectedTarget && selectedTarget.programs?.length > 0 && selectedProgram ? (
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
              {selectedProgram ? `Programa seleccionado: ${selectedProgram.programDescription}` : 'Selecciona un programa'}
            </Typography>
            <Divider sx={{ marginBottom: 1 }} />
            {selectedProgram && selectedProgram.operationalProjects?.length > 0 ? (
              <Box>
                {selectedProgram.operationalProjects.map((project) => (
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
            onSave={handleAssignProjectToProgram}
            assignedProyectIds={getAllAssignedProjectIds(targets)}
          />
        </Box>
      </>
    </Box>
  );
};

export default StrategicPlanningColumnsView;
