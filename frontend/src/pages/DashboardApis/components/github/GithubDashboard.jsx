import { useEffect, useState } from "react";
import { getGithubBranches, getGithubStats } from "../../../../api/github";
import { Box, Button, CircularProgress, Container, FormControl, InputLabel, Select, Typography, MenuItem } from "@mui/material";
import { GitHub } from "@mui/icons-material";
import styles from './GithubDashboard.module.css';
import CommitsLineGraph, { TopCollaboratorsPieChart, TopContributorsOfThePeriod, TopCollaboratorsBarChart } from "./components/Views/GithubViews";
import DashboardSection from "./components/DashboardSection/DashboardSection";
import { getTopCollaborators, getTopContributors } from "../../../../utils/integrationsUtils/githubApiUtils";
import { generateMockStats } from "./components/mockStats";


const GithubDashboard = ({ integration, project }) => {
    const [loading, setLoading] = useState(false);
    const [loadingMessage, setLoadingMessage] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const [errorType, setErrorType] = useState('');
    const [branches, setBranches] = useState([]);
    const [selectedBranch, setselectedBranch] = useState(null);
    const [selectedPeriod, setselectedPeriod] = useState('all');
    const [stats, setStats] = useState(null);


    const topCollaborators = stats && stats.commits ? getTopCollaborators(stats.commits) : [];
    const topContributors = stats && stats.commits ? getTopContributors(stats.commits) : null;
    const commitsData = stats && stats.commits;

    const githubDashboardSectionsContent = {
        section1: {
            title: "Colaboradores",
            content: {
                topColaboratorsPieChart: { view: <TopCollaboratorsPieChart topCollaborators={topCollaborators} />, cols: 2, rows: 1 },
                topContributorsOfThePeriod: { view: <TopContributorsOfThePeriod topContributors={topContributors} />, cols: 1, rows: 1 },
            }
        },
        section2: {
            title: "Commits",
            content: {
                commitsLineChart: { view: <CommitsLineGraph commitsData={commitsData} />, cols: 3, rows: 2 },

            }
        },
    }

    const circularProgressMessages = {
        branches: 'Obteniendo las ramas del repositorio',
        stats: 'Obteniendo los datos de la rama',
    };

    const fetchGithubData = async () => {
        if (!project || !integration) return;

        try {
            setLoading(true);
            setErrorMessage('');
            setErrorType('');
            setLoadingMessage(circularProgressMessages.branches);

            const respBranches = await getGithubBranches(integration.name);

            if (!respBranches || respBranches.length === 0) {
                setErrorMessage('No se encontraron ramas en el repositorio.');
                setErrorType('branches');
                return;
            }

            setBranches(respBranches);
            setselectedBranch(respBranches[0].name);

            setLoadingMessage(circularProgressMessages.stats);

            const respStats = await getGithubStats(
                integration.name,
                selectedPeriod,
                respBranches[0].name
            );

            
            const mockData = await generateMockStats(100);

            //setStats(mockData);
            setStats(respStats);

            console.log("Datos de la rama:", respStats);

        } catch (error) {
            console.log(error)
            setErrorMessage('Hubo un error al obtener los datos de GitHub. Inténtalo de nuevo más tarde.');
            setErrorType('general');
        } finally {
            setLoading(false);
            setLoadingMessage('');
        }
    };

    useEffect(() => {
        fetchGithubData();
    }, [integration, project]);

    // ===== RENDER PRINCIPAL =====
    if (loading) {
        return (
            <Box
                display="flex"
                flexDirection="column"
                justifyContent="center"
                alignItems="center"
                minHeight="80vh"
            >
                <CircularProgress />
                {loadingMessage && (
                    <Typography variant="body2" color="textSecondary" mt={2}>
                        {loadingMessage}
                    </Typography>
                )}
            </Box>
        );
    }

    if (errorMessage) {
        return (
            <Box
                display="flex"
                flexDirection="column"
                justifyContent="center"
                alignItems="center"
                minHeight="80vh"
                gap={2}
            >
                <Typography variant="h6" color="error" align="center">
                    {errorMessage}
                </Typography>

                {/* Solo mostramos botón si es error general */}
                {errorType === 'general' && (
                    <Button variant="contained" onClick={fetchGithubData}>
                        Reintentar
                    </Button>
                )}
            </Box>
        );
    }

    return (
        <Box className={styles.container}>
            <Box className={styles.dashboardHeader}>
                <Box className={styles.dashboardHeaderInfo}>
                    <GitHub fontSize="large" />
                    <Box className={styles.dashboardTitle} >
                        <Typography variant="h4">Dashboard Github</Typography>
                        <Typography variant="h6">{`Repositorio: ${integration.name}`}</Typography>
                    </Box>
                </Box>
                { /* Picker de ramas */}
                <FormControl className={styles.branchsPicker} >
                    <InputLabel>Rama</InputLabel>
                    <Select
                        label="Rama"
                        value={selectedBranch || ''}
                        onChange={(e) => setselectedBranch(e.target.value)}
                        MenuProps={{
                            disableScrollLock: true, // ⬅️ Esto evita que el body pierda el scroll
                        }}
                    >
                        {branches.map((branch) => (
                            <MenuItem key={branch.name} value={branch.name}>
                                {branch.name}
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>
                {/* Picker de periodo */}
                <FormControl className={styles.branchsPicker} >
                    <InputLabel>Periodo</InputLabel>
                    <Select
                        label="Periodo"
                        value={selectedPeriod || ''}
                        onChange={(e) => setselectedPeriod(e.target.value)}
                        MenuProps={{
                            disableScrollLock: true, // ⬅️ Esto evita que el body pierda el scroll
                        }}
                    >
                        <MenuItem key={'all'} value={'all'}>
                            Todos los datos
                        </MenuItem>
                        <MenuItem key={'lastWeek'} value={'lastWeek'}>
                            Última semana
                        </MenuItem>
                        <MenuItem key={'lastMonth'} value={'lastWeek'}>
                            Último mes
                        </MenuItem>
                        <MenuItem key={'lastSixMonths'} value={'lastWeek'}>
                            Últimos seis meses
                        </MenuItem>
                    </Select>
                </FormControl>
            </Box>
            <Box className={styles.dashboardConteiner}>
                {Object.values(githubDashboardSectionsContent).map((section, index) => (
                    <DashboardSection
                        key={index}
                        title={section.title}
                        content={section.content}
                        columns={3}
                    />
                ))}

            </Box>
        </Box>
    );
};

export default GithubDashboard;
