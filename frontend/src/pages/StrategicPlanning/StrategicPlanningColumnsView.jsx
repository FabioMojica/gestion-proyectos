import React, { useState, useEffect, useRef } from 'react';
import { Box, Typography, Divider, Paper, IconButton, Tooltip } from "@mui/material";
import UndoIcon from '@mui/icons-material/Undo';
import { LoadingButton } from '@mui/lab';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';

import AddIcon from '@mui/icons-material/Add';

import CreateMisionItemModal from './components/mision/CreateMisionItemModal.jsx';
import MisionItem from './components/Mision/MisionItem.jsx';

import CreateTargetModal from './components/targets/CreateTargetModal.jsx';
import DeleteTargetModal from './components/targets/DeleteTargetModal.jsx';
import TargetItem from './components/targets/TargetItem.jsx';

import CreateProgramModal from './components/Programs/CreateProgramModal';
import ProgramItem from './components/programs/ProgramItem.jsx';

import CreateProjectModal from './components/projects/CreateProjectModal.jsx';
import ProjectItem from './components/Projects/ProjectItem.jsx';

import { updateStrategicPlan } from '../../api/strategicPlans';

import { confirm } from 'material-ui-confirm';
import DeleteProgramModal from './components/Programs/DeleteProgramModal';
import { useToast } from '../../contexts/ToastContext';
import { buildPayloadFromData, isEqual, getAllAssignedProjectIds, buildPayload, updateTargetsWithEditedTarget, updateTargetsWithNewProgram, updateTargetsWithEditedProject, assignProjectToProgram, deleteProjectFromProgram } from "../../utils/strategicPlanningColumnsViewUtils.js";

const StrategicPlanningColumnsView = ({ data, year, onDirtyChange, onPlanSaved }) => {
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

  useEffect(() => {
    if (data) {
      originalDataRef.current = buildPayloadFromData(data);
    }
  }, [data]);

  const hasChanges = () => {
    return !isEqual(selectedMision, originalMisionRef.current) ||
      !isEqual(targets, originalTargetsRef.current);
  };

  useEffect(() => {
    const dirty = hasChanges();
    if (dirty !== isDirty) {
      setIsDirty(dirty);
    }
  }, [selectedMision, targets]);


  useEffect(() => {
    if (typeof onDirtyChange === "function") {
      onDirtyChange(isDirty);
    }
  }, [isDirty]);

  const handleSaveStrategicPlan = async () => {
    setSaving(true);
    try {
      const currentPayload = buildPayload(selectedMision, targets);

      await updateStrategicPlan(year, currentPayload);

      
      originalDataRef.current = buildPayloadFromData({
        mission: selectedMision,
        objectives: targets,
      });
      
      originalMisionRef.current = selectedMision;
      originalTargetsRef.current = targets;
      
      setIsDirty(false);
      
      onPlanSaved?.(currentPayload);
      
      addToast({ type: 'success', message: 'Plan estratégico guardado correctamente' });
    } catch (error) {
      const data = error?.response?.data;
      if (data && data.message && data.assignedProgramName) {
        const { projectName, assignedProgramName, year } = data;
        addToast({
          type: 'error',
          message: `Error al guardar plan estratégico: El proyecto ${projectName} ya está asignado a un programa (Programa: "${assignedProgramName}", Año: "${year}")`,
        });
      } else {
        addToast({ type: 'error', message: 'Ocurrió un error al guardar el plan estratégico. Inténtalo de nuevo más tarde.' });
      }
    } finally {
      setSaving(false);
    }
  };

  console.log('selectedMision:', JSON.stringify(selectedMision));


  const handleTargetClick = (target) => {
    setSelectedTarget({ ...target, programs: target.programs || [] });
    setSelectedProgram(null);
  };

  const handleProgramClick = (program) => {
    setSelectedProgram(program);
  };

  // MISION mmmmmmmmmmmmmmmmmmmmmmmmmmmmmm
  const handleAddMision = () => { setIsModalMisionOpen(true); };
  const handleSaveMision = (text) => { setSelectedMision(text); setIsModalMisionOpen(false); };
  const handleDeleteMision = () => {setSelectedMision('')};
  const handleCloseMisionModal = () => { setIsModalMisionOpen(false); };
  // OBJETIVOS oooooooooooooooooooooooooooo
  const handleAddTarget = () => { setIsTargetModalOpen(true); };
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

    const updatedTargets = updateTargetsWithEditedTarget(targets, updatedTarget);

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

      const updatedTargets = updateTargetsWithNewProgram(
        targets,
        selectedTarget.id,
        programText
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
  // PROYECTOS --------------------------------------------
  const handleAddProject = () => {
    setIsProjectModalOpen(true);
  };

  const handleCloseProjectModal = () => {
    setIsProjectModalOpen(false);
  };

  const handleEditProject = (updatedProject) => {
    if (!selectedTarget || !selectedProgram) return;

    const updatedTargets = updateTargetsWithEditedProject(
      targets,
      selectedTarget.id,
      selectedProgram.id,
      updatedProject
    );

    setTargets(updatedTargets);

    const updatedSelectedTarget = updatedTargets.find(t => t.id === selectedTarget.id);
    const updatedSelectedProgram = updatedSelectedTarget.programs.find(p => p.id === selectedProgram.id);

    setSelectedTarget(updatedSelectedTarget);
    setSelectedProgram(updatedSelectedProgram);
  };

  const handleAssignProjectToProgram = (project) => {

    if (!selectedTarget || !selectedProgram) return;

    const updatedTargets = assignProjectToProgram(
      targets,
      selectedTarget.id,
      selectedProgram.id,
      project
    );

    setTargets(updatedTargets);

    const updatedSelectedTarget = updatedTargets.find(t => t.id === selectedTarget.id);
    const updatedSelectedProgram = updatedSelectedTarget.programs.find(p => p.id === selectedProgram.id);

    setSelectedTarget(updatedSelectedTarget);
    setSelectedProgram(updatedSelectedProgram);
    setIsProjectModalOpen(false);
  };

  const handleDeleteProject = (project) => {
    if (!selectedTarget || !selectedProgram) return;
    const updatedTargets = deleteProjectFromProgram(
      targets,
      selectedTarget.id,
      selectedProgram.id,
      project?.id
    );
    setTargets(updatedTargets);
    const updatedSelectedTarget = updatedTargets.find(t => t.id === selectedTarget.id);
    const updatedSelectedProgram = updatedSelectedTarget.programs.find(p => p.id === selectedProgram.id);
    setSelectedTarget(updatedSelectedTarget);
    setSelectedProgram(updatedSelectedProgram);
    setIsDirty(true);
  };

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
            console.log(originalTargetsRef.current);
          } else {
            setSelectedMision('');
            setTargets([]);
            originalMisionRef.current = '';
            originalTargetsRef.current = [];
          }
          setSelectedTarget(null);
          setSelectedProgram(null);
          setIsDirty(false);
          addToast({ type: 'success', message: 'Cambios descartados exitosamente' })
        }
      })
      .catch(() => { });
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
              <MisionItem text={selectedMision} onEdit={handleSaveMision} onDelete={handleDeleteMision} isSelected={true} onSelect={() => setSelectedMision(selectedMision)} />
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
              if(selectedProgram) setSelectedProgram(null);
              setIsDeleteTargetModalOpen(false);
            }}
          />

          {/* Columna Programas */}
          {/* <Paper sx={{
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
          </Paper> */}
          {/* Columna Programas */}
          <Paper sx={{ width: "25%", padding: 2, boxShadow: 3, borderRadius: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: 40 }}>
              <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                Programas
              </Typography>
              {selectedTarget && (
                <IconButton onClick={handleAddProgram}>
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
              Todos los programas
            </Typography>
            <Divider sx={{ marginBottom: 1 }} />

            {targets && targets.length > 0 ? (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {targets.map((target) => (
                  <Box
                    key={target.id}
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      padding: 1,
                      '&:hover': { backgroundColor: '#f5f5f5' },
                      borderRadius: 1,
                      marginBottom: 1,
                      cursor: 'pointer',
                      border: '1px solid #e0e0e0',
                      boxShadow: '0px 2px 5px rgba(0, 0, 0, 0.1)',
                    }}
                  >
                    <Typography variant="subtitle2" sx={{ fontWeight: 'bold', mb: 1 }}>
                      🎯 {target.objectiveTitle}
                    </Typography>
                    {target.programs && target.programs.length > 0 ? (
                      target.programs.map((program, index) => (
                        <ProgramItem
                          program={program}
                          key={program.id}
                          index={index + 1}
                          onClick={() => handleProgramClick(program)}
                          onEdit={handleEditProgram}
                          onDelete={() => {
                            setSelectedTarget(target); // importante: establecer de qué objetivo es
                            handleDeleteOpenProgramModal(program.id);
                          }}
                        />
                      ))
                    ) : (
                      <Typography variant="body2" color="textSecondary">Sin programas</Typography>
                    )}
                  </Box>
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
                    onDelete={() => handleDeleteProject(project)}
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
