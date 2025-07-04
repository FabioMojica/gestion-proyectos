import React, { useState, useEffect, useRef } from 'react';
import { Box, Button } from '@mui/material';
import MisionColumn from './components/mision/MisionColumn';
import CreateMisionItemModal from './components/mision/CreateMisionItemModal';
import ObjectivesColumn from './components/objetives/ObjectiveColumn';
import CreateObjectiveModal from './components/objetives/CreateObjectiveModal';
import DeleteObjectiveModal from './components/objetives/DeleteObjectiveModal';
import ProgramsColumn from './components/programs/ProgramsColumn';
import CreateProgramModal from './components/programs/CreateProgramModal';
import DeleteProgramModal from './components/programs/DeleteProgramModal';
import ProjectsColumn from './components/projects/ProjectsColumn';
import CreateProjectModal from './components/projects/CreateProjectModal';

import { useToast } from '../../contexts/ToastContext';
import { updateStrategicPlan } from '../../api/strategicPlans.js';
import { generateTempId } from '../../utils/strategicPlanningColumnsViewUtils.js';
import { normalizePlanData } from '../../utils/normalizePlanData.js';

const StrategicPlanningColumnsView = ({ data, year, onDirtyChange, onPlanSaved }) => {
  console.log("***>", data)
  const [mission, setMission] = useState(data?.mission || '');
  const [selectedItem, setSelectedItem] = useState('mision');
  const [isDirty, setIsDirty] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const [objectives, setObjectives] = useState(data?.objectives || []);
  const [selectedObjectiveId, setSelectedObjectiveId] = useState(null);
  const selectedObjective = objectives.find(o => o.id === selectedObjectiveId) || null;

  const [isCreateObjectiveModalOpen, setIsCreateObjectiveModalOpen] = useState(false);
  const [objectiveToDelete, setObjectiveToDelete] = useState(null);

  const [isCreateProgramModalOpen, setIsCreateProgramModalOpen] = useState(false);
  const [programToDelete, setProgramToDelete] = useState(null);  
  const [selectedProgramId, setSelectedProgramId] = useState(null);
  const selectedProgram = selectedObjective?.programs?.find(p => p.id === selectedProgramId) || null;

  const [isCreateProjectModalOpen, setIsCreateProjectModalOpen] = useState(false);

  const addToast = useToast();

  const containerRef = useRef(null);

  useEffect(() => {
    onDirtyChange(isDirty);
  }, [isDirty, onDirtyChange]);

  useEffect(() => {
    setMission(data?.mission || '');
    setIsDirty(false);
  }, [data]);

  const handleEditMission = (newText) => {
    setMission(newText);
    setIsDirty(true);
  };

  const handleDeleteMission = () => {
    setMission('');
    setIsDirty(true);
  };

  const handleCreateMission = () => {
    setIsCreateModalOpen(true);
  };

  const handleSelectMission = () => {
    setSelectedItem('mision');
  };

  const handleSaveNewMission = (newText) => {
    setMission(newText);
    setIsDirty(true);
    setSelectedItem('mision');
  };

  const handleSelectObjective = (id) => {
  setSelectedObjectiveId(id);
  setSelectedItem('objetivo');
  containerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
};



  const handleEditObjective = (id, editedObj) => {
    setObjectives((prev) =>
      prev.map((obj) => (obj.id === id ? { ...obj, ...editedObj } : obj))
    );
    setIsDirty(true);
  };

  const handleCreateObjective = () => {
    setIsCreateObjectiveModalOpen(true);
  };

  const handleSaveNewObjective = (newObjectiveData) => {
    const newObjective = {
      id: generateTempId(),
      objectiveTitle: newObjectiveData.objectiveText,
      indicators: newObjectiveData.indicators || [],
      programs: [],
    };
    setObjectives((prev) => [...prev, newObjective]);
    setIsDirty(true);
    setSelectedObjectiveId(newObjective.id);
  };

  const handleDeleteObjective = (id) => {
    const obj = objectives.find((o) => o.id === id);
    if (obj) {
      setObjectiveToDelete(obj);
    }
  };

  const confirmDeleteObjective = (id) => {
    setObjectives((prev) => prev.filter((o) => o.id !== id));
    setIsDirty(true);
    setObjectiveToDelete(null);
    if (selectedObjectiveId === id) setSelectedObjectiveId(null);
  };


  const [programs, setPrograms] = useState(() => {
    // Extraemos todos los programas desde los objetivos
    if (!objectives) return [];
    return objectives.flatMap((obj) => obj.programs || []);
  });

  // const handleSelectProgram = (id) => {
  //   setSelectedProgramId(id);
  //   setSelectedItem('programa');
  // };
  const handleSelectProgram = (id) => {
  setSelectedProgramId(id);
  setSelectedItem('programa');
};



  const handleEditProgram = (editedProgram) => {
    // Actualizamos el programa dentro del objetivo correspondiente
    setObjectives((prev) =>
      prev.map((obj) => {
        if (!obj.programs) return obj;
        return {
          ...obj,
          programs: obj.programs.map((prog) =>
            prog.id === editedProgram.id ? { ...prog, ...editedProgram } : prog
          ),
        };
      })
    );
    setIsDirty(true);
  };

  const handleDeleteProgram = (programId) => {
    const program = objectives
      .flatMap((obj) => obj.programs || [])
      .find((p) => p.id === programId);

    if (program) {
      setProgramToDelete(program);
    }
  };

  const confirmDeleteProgram = (programId) => {
    setObjectives((prev) =>
      prev.map((obj) => ({
        ...obj,
        programs: obj.programs.filter((prog) => prog.id !== programId),
      }))
    );
    setIsDirty(true);
    if (selectedProgramId === programId) setSelectedProgramId(null);
    setProgramToDelete(null);
  };

  const handleSaveNewProgram = (programText) => {
    if (!selectedObjectiveId) return;

    const newProgram = {
      id: generateTempId(),
      programDescription: programText,
    };

    setObjectives((prev) =>
      prev.map((obj) =>
        obj.id === selectedObjectiveId
          ? { ...obj, programs: [...(obj.programs || []), newProgram] }
          : obj
      )
    );
    setIsDirty(true);
    setSelectedProgramId(newProgram.id);
  };

  const handleSaveNewProject = (selectedProject) => {
    if (!selectedProgramId) return;

    setObjectives((prev) =>
      prev.map((obj) => ({
        ...obj,
        programs: obj.programs.map((prog) =>
          prog.id === selectedProgramId
            ? {
              ...prog,
              operationalProjects: [...(prog.operationalProjects || []), selectedProject],
            }
            : prog
        ),
      }))
    );

    setIsDirty(true);
    setIsCreateProjectModalOpen(false);
  };

  const handleSavePlan = async () => {
    try {

      const payload = {
        mission,
        objectives: objectives.map(obj => ({
          id: typeof obj.id === 'number' ? obj.id : undefined,
          objectiveTitle: obj.objectiveTitle || obj.title,
          indicators: (obj.indicators || []).map(ind => ({
            id: typeof ind.id === 'number' ? ind.id : undefined,
            concept: ind.concept,
            amount: ind.amount,
          })),
          programs: (obj.programs || []).map(prog => ({
            id: typeof prog.id === 'number' ? prog.id : undefined,
            programDescription: prog.programDescription || prog.description,
            operationalProjects: (prog.operationalProjects || []).map(proj => ({
              id: typeof proj.id === 'number' ? proj.id : undefined,
              name: proj.name,
              description: proj.description,
              image_url: proj.image_url,
            })),
          })),
        })),
      };

      const updated = await updateStrategicPlan(year, payload);
      if (onPlanSaved) onPlanSaved(normalizePlanData(updated));
      setIsDirty(false);

      addToast({ type: 'success', message: 'Plan estratégico guardado correctamente.' });

    } catch (error) {
      console.error('Error guardando plan:', error);
      addToast({ type: 'error', message: 'Error al guardar el plan estratégico. Intenta de nuevo.' });
    }
  };

  return (
    <>
      <Box sx={{ p: 2, borderTop: '1px solid #ccc', display: 'flex', justifyContent: 'flex-end' }}>
        <Button
          variant="contained"
          color="primary"
          onClick={handleSavePlan}
          disabled={!isDirty}
        >
          Guardar Plan
        </Button>
      </Box>
      <Box ref={containerRef} sx={{ display: 'flex', gap: 2, overflowX: 'auto', p: 2 }}>
        <MisionColumn
          mission={mission}
          onEdit={handleEditMission}
          onDelete={handleDeleteMission}
          onCreate={handleCreateMission}
          isSelected={selectedItem === 'mision'}
          onSelect={handleSelectMission}
        />

        <ObjectivesColumn
          objectives={objectives}
          selectedObjectiveId={selectedObjectiveId}
          onSelectObjective={handleSelectObjective}
          onEditObjective={handleEditObjective}
          onDeleteObjective={handleDeleteObjective}
          onCreateObjective={handleCreateObjective}
          mission={mission}
        />

        <ProgramsColumn
          objectives={objectives}
          selectedProgramId={selectedProgramId}
          selectedObjectiveId={selectedObjectiveId}
          onSelectProgram={handleSelectProgram}
          onEditProgram={handleEditProgram}
          onDeleteProgram={handleDeleteProgram}
          onViewProgram={() => { }}
          onCreateProgram={() => setIsCreateProgramModalOpen(true)}
          selectedObjective={selectedObjective}
        />

        <ProjectsColumn
          objectives={objectives}
          selectedProgramId={selectedProgramId}
          onEditProgram={handleEditProgram}
          onUnlinkProject={(programId, projectId) => {
            setObjectives((prev) =>
              prev.map((obj) => ({
                ...obj,
                programs: obj.programs.map((prog) =>
                  prog.id === programId
                    ? {
                      ...prog,
                      operationalProjects: (prog.operationalProjects || []).filter(
                        (proj) => proj.id !== projectId
                      ),
                    }
                    : prog
                ),
              }))
            );
            setIsDirty(true);
          }}
          onViewProject={(id) => window.open(`/proyectos/${id}`, '_blank')}
          onAddProject={() => setIsCreateProjectModalOpen(true)}
          selectedProgram={selectedProgram}
        />

      </Box>

      <CreateMisionItemModal
        open={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSave={handleSaveNewMission}
      />
      <CreateObjectiveModal
        open={isCreateObjectiveModalOpen}
        onClose={() => setIsCreateObjectiveModalOpen(false)}
        onSave={handleSaveNewObjective}
      />
      <DeleteObjectiveModal
        open={!!objectiveToDelete}
        onClose={() => setObjectiveToDelete(null)}
        objective={objectiveToDelete}
        onDelete={confirmDeleteObjective}
      />
      <CreateProgramModal
        open={isCreateProgramModalOpen}
        onClose={() => setIsCreateProgramModalOpen(false)}
        onSave={handleSaveNewProgram}
      />
      <DeleteProgramModal
        open={!!programToDelete}
        onClose={() => setProgramToDelete(null)}
        program={programToDelete}
        onDelete={() => confirmDeleteProgram(programToDelete?.id)}
      />
      <CreateProjectModal
        open={isCreateProjectModalOpen}
        onClose={() => setIsCreateProjectModalOpen(false)}
        onSave={handleSaveNewProject}
        targets={objectives}
      />
    </>
  );
};

export default StrategicPlanningColumnsView;




