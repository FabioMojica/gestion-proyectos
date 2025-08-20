import { useEffect, useState, useMemo } from 'react';
import {
  Box,
  TextField,
  Select,
  MenuItem,
  Card,
  CardContent,
  Typography,
  InputLabel,
  FormControl,
  CardActionArea,
  Button,
  CircularProgress,
  Chip
} from '@mui/material';
import { getRepos } from '../../api/github';
import { useToast } from '../../contexts/ToastContext';

const GithubReposPage = () => {
  const [repos, setRepos] = useState([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('alphabetical-asc');
  const [loading, setLoading] = useState(true);

  const addToast = useToast();

  useEffect(() => {
    const fetchRepos = async () => {
      try {
        const data = await getRepos();
        setRepos(data);
      } catch (error) {
        console.error(error);
        addToast({ type: 'error', message: 'Error al obtener repositorios desde GitHub.' });
      } finally {
        setLoading(false);
      }
    };

    fetchRepos();
  }, []);

  const filteredRepos = useMemo(() => {
    let result = repos.filter(repo =>
      repo.name.toLowerCase().includes(search.toLowerCase())
    );

    switch (filter) {
      case 'alphabetical-asc':
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'alphabetical-desc':
        result.sort((a, b) => b.name.localeCompare(a.name));
        break;
      case 'stars-desc':
        result.sort((a, b) => b.stargazers_count - a.stargazers_count);
        break;
      case 'forks-desc':
        result.sort((a, b) => b.forks_count - a.forks_count);
        break;
      case 'updated-recent':
        result.sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));
        break;
    }

    return result;
  }, [search, filter, repos]);

  return (
    <Box sx={{ p: 4 }}>
      <Typography variant="h4" gutterBottom>Repositorios de GitHub</Typography>

      <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
        <TextField
          label="Buscar repositorio"
          variant="outlined"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          fullWidth
        />

        <FormControl sx={{ minWidth: 220 }}>
          <InputLabel>Ordenar por</InputLabel>
          <Select
            value={filter}
            label="Ordenar por"
            onChange={(e) => setFilter(e.target.value)}
          >
            <MenuItem value="alphabetical-asc">Alfabético A-Z</MenuItem>
            <MenuItem value="alphabetical-desc">Alfabético Z-A</MenuItem>
            <MenuItem value="stars-desc">Más estrellas</MenuItem>
            <MenuItem value="forks-desc">Más forks</MenuItem>
            <MenuItem value="updated-recent">Actualización reciente</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <CircularProgress />
        </Box>
      ) : filteredRepos.length === 0 ? (
        <Typography variant="h6" color="textSecondary" sx={{ mt: 4, textAlign: 'center' }}>
          No se encontraron repositorios.
        </Typography>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {filteredRepos.map((repo) => (
            <Card key={repo.id} variant="outlined">
              <CardActionArea component="a" href={repo.html_url} target="_blank" rel="noopener noreferrer">
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                    <Typography variant="h6">{repo.name}</Typography>
                    <Chip label={repo.private ? 'Privado' : 'Público'} color={repo.private ? 'default' : 'success'} />
                  </Box>

                  <Typography variant="body2" color="textSecondary">
                    {repo.description || 'Sin descripción'}
                  </Typography>

                  <Box sx={{ display: 'flex', gap: 2, mt: 1 }}>
                    <Typography variant="body2">⭐ {repo.stargazers_count}</Typography>
                    <Typography variant="body2">🍴 {repo.forks_count}</Typography>
                    <Typography variant="body2">🕒 Actualizado: {new Date(repo.updated_at).toLocaleDateString()}</Typography>
                  </Box>
                </CardContent>
              </CardActionArea>
            </Card>
          ))}
        </Box>
      )}
    </Box>
  );
};

export default GithubReposPage;