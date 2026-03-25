import { useState, useEffect, useRef, useCallback } from 'react';
import {
    Box,
    Card,
    CardContent,
    Typography,
    TextField,
    Button,
    Alert,
    CircularProgress,
    Divider,
    Chip,
    Select,
    MenuItem,
    FormControl,
    InputLabel,
    List,
    ListItem,
    ListItemText,
    ListItemIcon,
    IconButton,
    Tooltip,
    LinearProgress,
    FormControlLabel,
    Checkbox,
} from '@mui/material';
import { Title, useDataProvider, useNotify } from 'react-admin';
import CategoryIcon from '@mui/icons-material/Category';
import InventoryIcon from '@mui/icons-material/Inventory';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorIcon from '@mui/icons-material/Error';
import LinkIcon from '@mui/icons-material/Link';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import SyncIcon from '@mui/icons-material/Sync';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import RefreshIcon from '@mui/icons-material/Refresh';

const apiUrl = import.meta.env.VITE_API_URL?.replace(/\/api$/, '') || 'http://localhost:4000';

const getToken = () => {
    try {
        const auth = JSON.parse(localStorage.getItem('auth') || '{}');
        return auth.access_token || auth.token || '';
    } catch {
        return '';
    }
};

async function apiCall<T>(path: string, options: RequestInit = {}): Promise<T> {
    const token = getToken();
    const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...(options.headers as Record<string, string> || {}),
    };

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const res = await fetch(`${apiUrl}${path}`, {
        ...options,
        headers,
    });

    if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || `HTTP ${res.status}`);
    }
    return res.json();
}

interface QueueJob {
    id: string;
    name: string;
    data: { url: string; categoryId?: number; limit?: number; parentGroupId?: string };
    state: 'active' | 'waiting' | 'completed' | 'failed' | 'delayed';
    failedReason?: string;
    processedOn?: number;
    finishedOn?: number;
    timestamp: number;
}

interface QueueStats {
    active: number;
    waiting: number;
    completed: number;
    failed: number;
    delayed: number;
}

interface Category {
    id: number;
    name: string;
}

const stateConfig = {
    active: { label: 'В обработке', color: 'primary' as const, icon: <SyncIcon fontSize="small" sx={{ animation: 'spin 1s linear infinite', '@keyframes spin': { '0%': { transform: 'rotate(0deg)' }, '100%': { transform: 'rotate(360deg)' } } }} /> },
    waiting: { label: 'В очереди', color: 'default' as const, icon: <HourglassEmptyIcon fontSize="small" /> },
    completed: { label: 'Готово', color: 'success' as const, icon: <CheckCircleIcon fontSize="small" color="success" /> },
    failed: { label: 'Ошибка', color: 'error' as const, icon: <ErrorIcon fontSize="small" color="error" /> },
    delayed: { label: 'Отложен', color: 'warning' as const, icon: <HourglassEmptyIcon fontSize="small" /> },
};

const exampleCategories = [
    'https://catalog.onliner.by/mobile',
    'https://catalog.onliner.by/notebook',
    'https://catalog.onliner.by/motoblok',
];

export const Parser = () => {
    const notify = useNotify();
    const dataProvider = useDataProvider();

    const [catUrl, setCatUrl] = useState('');
    const [catLimit, setCatLimit] = useState(20);
    const [catCategoryId, setCatCategoryId] = useState<number | ''>('');
    const [catLoading, setCatLoading] = useState(false);

    const [prodUrl, setProdUrl] = useState('');
    const [prodCategoryId, setProdCategoryId] = useState<number | ''>('');
    const [prodLoading, setProdLoading] = useState(false);
    const [prodNoVariants, setProdNoVariants] = useState(false);

    const [categories, setCategories] = useState<Category[]>([]);
    const [catLoadedOnce, setCatLoadedOnce] = useState(false);

    const [jobs, setJobs] = useState<QueueJob[]>([]);
    const [stats, setStats] = useState<QueueStats>({ active: 0, waiting: 0, completed: 0, failed: 0, delayed: 0 });
    const [isPolling, setIsPolling] = useState(false);
    const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
    const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null);

    const fetchJobs = useCallback(async () => {
        try {
            const data = await apiCall<{ jobs: QueueJob[]; counts: QueueStats }>('/api/parser/jobs');
            setJobs(data.jobs);
            setStats(data.counts);
            setLastUpdated(new Date());
        } catch {
            // silently fail - don't spam errors while polling
        }
    }, []);

    const startPolling = useCallback(() => {
        if (pollingRef.current) return;
        setIsPolling(true);
        fetchJobs();
        pollingRef.current = setInterval(fetchJobs, 2000);
    }, [fetchJobs]);

    const stopPolling = useCallback(() => {
        if (pollingRef.current) {
            clearInterval(pollingRef.current);
            pollingRef.current = null;
        }
        setIsPolling(false);
    }, []);

    useEffect(() => {
        startPolling();
        return () => stopPolling();
    }, [startPolling, stopPolling]);

    // Auto-stop polling when nothing active
    useEffect(() => {
        if (stats.active === 0 && stats.waiting === 0 && stats.delayed === 0 && isPolling && lastUpdated) {
            // Keep polling anyway - user might want to watch state
        }
    }, [stats, isPolling, lastUpdated]);

    const loadCategories = async () => {
        if (catLoadedOnce) return;
        try {
            const { data } = await dataProvider.getList('categories', {
                pagination: { page: 1, perPage: 100 },
                sort: { field: 'name', order: 'ASC' },
                filter: {},
            });
            setCategories(data as Category[]);
            setCatLoadedOnce(true);
        } catch {
            notify('Не удалось загрузить категории', { type: 'error' });
        }
    };

    const handleCategoryParse = async () => {
        if (!catUrl.trim()) { notify('Введите URL категории', { type: 'warning' }); return; }
        if (!catCategoryId) { notify('Выберите категорию', { type: 'warning' }); return; }
        setCatLoading(true);
        try {
            await apiCall('/api/parser/import', {
                method: 'POST',
                body: JSON.stringify({ url: catUrl, type: 'category', limit: catLimit, categoryId: Number(catCategoryId) }),
            });
            notify(`✅ Парсинг категории запущен! Лимит: ${catLimit} товаров`, { type: 'success' });
            fetchJobs();
        } catch (err: any) {
            notify(`❌ Ошибка: ${err.message}`, { type: 'error' });
        } finally {
            setCatLoading(false);
        }
    };

    const handleProductParse = async () => {
        if (!prodUrl.trim()) { notify('Введите URL товара', { type: 'warning' }); return; }
        if (!prodCategoryId) { notify('Выберите категорию', { type: 'warning' }); return; }
        setProdLoading(true);
        try {
            await apiCall('/api/parser/import', {
                method: 'POST',
                body: JSON.stringify({ url: prodUrl, type: 'product', categoryId: Number(prodCategoryId), noVariants: prodNoVariants }),
            });
            notify('✅ Парсинг товара запущен!', { type: 'success' });
            fetchJobs();
        } catch (err: any) {
            notify(`❌ Ошибка: ${err.message}`, { type: 'error' });
        } finally {
            setProdLoading(false);
        }
    };

    const activeJobs = jobs.filter(j => j.state === 'active');
    const waitingJobs = jobs.filter(j => j.state === 'waiting' || j.state === 'delayed');
    const doneJobs = jobs.filter(j => j.state === 'completed' || j.state === 'failed');

    return (
        <Box p={3}>
            <Title title="Парсер товаров" />

            {/* Header */}
            <Box display="flex" alignItems="center" justifyContent="space-between" mb={3}>
                <Box>
                    <Typography variant="h5" fontWeight={700}>🤖 Парсер товаров</Typography>
                    <Typography variant="body2" color="text.secondary">
                        Парсинг с Onliner.by — задачи выполняются асинхронно на сервере
                    </Typography>
                </Box>
                <Box display="flex" alignItems="center" gap={1}>
                    {lastUpdated && (
                        <Typography variant="caption" color="text.secondary">
                            Обновлено: {lastUpdated.toLocaleTimeString()}
                        </Typography>
                    )}
                    <Tooltip title={isPolling ? 'Остановить авто-обновление' : 'Включить авто-обновление (каждые 2с)'}>
                        <IconButton onClick={isPolling ? stopPolling : startPolling} color={isPolling ? 'primary' : 'default'} size="small">
                            <RefreshIcon sx={isPolling ? { animation: 'spin 2s linear infinite', '@keyframes spin': { '0%': { transform: 'rotate(0deg)' }, '100%': { transform: 'rotate(360deg)' } } } : {}} />
                        </IconButton>
                    </Tooltip>
                </Box>
            </Box>

            {/* Queue Stats Bar */}
            <Card variant="outlined" sx={{ borderRadius: 3, mb: 3 }}>
                <CardContent sx={{ py: 1.5, '&:last-child': { pb: 1.5 } }}>
                    <Box display="flex" alignItems="center" gap={2} flexWrap="wrap">
                        <Typography variant="body2" fontWeight={600} color="text.secondary">Очередь:</Typography>
                        <Chip icon={<SyncIcon />} label={`${stats.active} в обработке`} color={stats.active > 0 ? 'primary' : 'default'} size="small" variant={stats.active > 0 ? 'filled' : 'outlined'} />
                        <Chip icon={<HourglassEmptyIcon />} label={`${stats.waiting + stats.delayed} ожидает`} color={stats.waiting > 0 ? 'warning' : 'default'} size="small" variant={stats.waiting > 0 ? 'filled' : 'outlined'} />
                        <Chip icon={<CheckCircleIcon />} label={`${stats.completed} готово`} color="success" size="small" variant="outlined" />
                        {stats.failed > 0 && <Chip icon={<ErrorIcon />} label={`${stats.failed} ошибок`} color="error" size="small" />}
                    </Box>
                    {(stats.active > 0 || stats.waiting > 0) && (
                        <LinearProgress sx={{ mt: 1, borderRadius: 1 }} />
                    )}
                </CardContent>
            </Card>

            {/* Forms */}
            <Box display="grid" gridTemplateColumns={{ xs: '1fr', md: '1fr 1fr' }} gap={3} mb={3}>
                {/* Category Parser */}
                <Card variant="outlined" sx={{ borderRadius: 3 }}>
                    <CardContent>
                        <Box display="flex" alignItems="center" gap={1} mb={2}>
                            <CategoryIcon color="primary" />
                            <Typography variant="h6" fontWeight={600}>Парсинг категории</Typography>
                        </Box>

                        <Box mb={1.5}>
                            <Typography variant="caption" color="text.secondary">Примеры URL:</Typography>
                            <Box display="flex" flexWrap="wrap" gap={0.5} mt={0.5}>
                                {exampleCategories.map(ex => (
                                    <Chip key={ex} label={ex.split('/').pop()} size="small" clickable icon={<LinkIcon />}
                                        onClick={() => setCatUrl(ex)} variant="outlined" />
                                ))}
                            </Box>
                        </Box>

                        <TextField fullWidth label="URL категории на Onliner" placeholder="https://catalog.onliner.by/mobile"
                            value={catUrl} onChange={e => setCatUrl(e.target.value)} size="small" sx={{ mb: 2 }}
                            InputProps={{ startAdornment: <LinkIcon sx={{ mr: 1, color: 'text.secondary', fontSize: 18 }} /> }} />

                        <TextField fullWidth label="Лимит товаров" type="number" value={catLimit}
                            onChange={e => setCatLimit(Math.max(1, Math.min(500, Number(e.target.value))))}
                            size="small" sx={{ mb: 2 }} helperText="Макс. кол-во товаров (1–500)"
                            inputProps={{ min: 1, max: 500 }} />

                        <FormControl fullWidth size="small" sx={{ mb: 2 }}>
                            <InputLabel>В какую категорию добавить *</InputLabel>
                            <Select value={catCategoryId} label="В какую категорию добавить *"
                                onChange={e => setCatCategoryId(e.target.value as number)} onOpen={loadCategories}>
                                {categories.length === 0 && <MenuItem disabled value=""><em>Загрузка...</em></MenuItem>}
                                {categories.map(cat => (
                                    <MenuItem key={cat.id} value={cat.id}>#{cat.id} — {cat.name}</MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        <Button fullWidth variant="contained" color="primary" size="large"
                            startIcon={catLoading ? <CircularProgress size={18} color="inherit" /> : <PlayArrowIcon />}
                            onClick={handleCategoryParse} disabled={catLoading || !catUrl.trim() || !catCategoryId}
                            sx={{ borderRadius: 2, fontWeight: 600 }}>
                            {catLoading ? 'Запуск...' : `Запустить (${catLimit} тов.)`}
                        </Button>
                    </CardContent>
                </Card>

                {/* Product Parser */}
                <Card variant="outlined" sx={{ borderRadius: 3 }}>
                    <CardContent>
                        <Box display="flex" alignItems="center" gap={1} mb={2}>
                            <InventoryIcon color="secondary" />
                            <Typography variant="h6" fontWeight={600}>Парсинг одного товара</Typography>
                        </Box>

                        <TextField fullWidth label="URL товара на Onliner" placeholder="https://catalog.onliner.by/mobile/samsung/..."
                            value={prodUrl} onChange={e => setProdUrl(e.target.value)} size="small" sx={{ mb: 2 }}
                            InputProps={{
                                startAdornment: <LinkIcon sx={{ mr: 1, color: 'text.secondary', fontSize: 18 }} />,
                                endAdornment: prodUrl && (
                                    <Tooltip title="Копировать">
                                        <IconButton size="small" onClick={() => navigator.clipboard.writeText(prodUrl)}>
                                            <ContentCopyIcon fontSize="small" />
                                        </IconButton>
                                    </Tooltip>
                                ),
                            }} />

                        <FormControl fullWidth size="small" sx={{ mb: 2 }}>
                            <InputLabel>Категория товара *</InputLabel>
                            <Select value={prodCategoryId} label="Категория товара *"
                                onChange={e => setProdCategoryId(e.target.value as number)} onOpen={loadCategories}>
                                {categories.length === 0 && <MenuItem disabled value=""><em>Загрузка...</em></MenuItem>}
                                {categories.map(cat => (
                                    <MenuItem key={cat.id} value={cat.id}>#{cat.id} — {cat.name}</MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        <FormControlLabel
                            control={<Checkbox checked={prodNoVariants} onChange={(e) => setProdNoVariants(e.target.checked)} size="small" />}
                            label="Парсить только один товар (без вариантов)"
                            sx={{ mb: 1.5, display: 'block' }}
                        />

                        <Alert severity="info" sx={{ mb: 2, borderRadius: 2 }}>
                            {prodNoVariants ? "Варианты (память, цвет и т.д.) загружены НЕ будут." : "Если товар уже существует — обновится. Варианты добавятся автоматически."}
                        </Alert>

                        <Button fullWidth variant="contained" color="secondary" size="large"
                            startIcon={prodLoading ? <CircularProgress size={18} color="inherit" /> : <PlayArrowIcon />}
                            onClick={handleProductParse} disabled={prodLoading || !prodUrl.trim() || !prodCategoryId}
                            sx={{ borderRadius: 2, fontWeight: 600 }}>
                            {prodLoading ? 'Запуск...' : 'Запустить парсинг'}
                        </Button>
                    </CardContent>
                </Card>
            </Box>

            {/* Live Job Feed */}
            <Card variant="outlined" sx={{ borderRadius: 3 }}>
                <CardContent>
                    <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
                        <Box display="flex" alignItems="center" gap={1}>
                            <Typography variant="h6" fontWeight={600}>📋 Очередь в реальном времени</Typography>
                            {isPolling && <Chip label="LIVE" size="small" color="success" sx={{ fontWeight: 700, fontSize: 10 }} />}
                        </Box>
                        <Typography variant="caption" color="text.secondary">Последние 50 задач</Typography>
                    </Box>

                    {/* Active Jobs */}
                    {activeJobs.length > 0 && (
                        <>
                            <Typography variant="subtitle2" color="primary" fontWeight={600} mb={1}>
                                ⚙️ В обработке ({activeJobs.length})
                            </Typography>
                            <List dense disablePadding sx={{ mb: 2 }}>
                                {activeJobs.map(job => (
                                    <JobRow key={job.id} job={job} />
                                ))}
                            </List>
                        </>
                    )}

                    {/* Waiting Jobs */}
                    {waitingJobs.length > 0 && (
                        <>
                            <Typography variant="subtitle2" color="warning.main" fontWeight={600} mb={1}>
                                ⏳ Ожидает ({waitingJobs.length})
                            </Typography>
                            <List dense disablePadding sx={{ mb: 2 }}>
                                {waitingJobs.slice(0, 5).map(job => (
                                    <JobRow key={job.id} job={job} />
                                ))}
                                {waitingJobs.length > 5 && (
                                    <Typography variant="caption" color="text.secondary" sx={{ pl: 5 }}>
                                        ...и ещё {waitingJobs.length - 5} задач
                                    </Typography>
                                )}
                            </List>
                        </>
                    )}

                    {/* Completed/Failed Jobs */}
                    {doneJobs.length > 0 && (
                        <>
                            {(activeJobs.length > 0 || waitingJobs.length > 0) && <Divider sx={{ mb: 2 }} />}
                            <Typography variant="subtitle2" color="text.secondary" fontWeight={600} mb={1}>
                                ✅ Выполненные / ❌ Ошибки
                            </Typography>
                            <List dense disablePadding>
                                {doneJobs.slice(0, 20).map(job => (
                                    <JobRow key={job.id} job={job} />
                                ))}
                            </List>
                        </>
                    )}

                    {jobs.length === 0 && (
                        <Box textAlign="center" py={4} color="text.secondary">
                            <Typography>Очередь пуста. Запусти парсинг чтобы увидеть прогресс.</Typography>
                        </Box>
                    )}
                </CardContent>
            </Card>
        </Box>
    );
};

function JobRow({ job }: { job: QueueJob }) {
    const cfg = stateConfig[job.state] || stateConfig.waiting;
    const isVariant = !!job.data.parentGroupId;
    const label = job.name === 'import-category' ? '📂 Категория' : isVariant ? '🔀 Вариант' : '📦 Товар';
    const shortUrl = job.data.url?.split('/').slice(-2).join('/') || job.data.url || '—';

    return (
        <ListItem sx={{ py: 0.5, px: 1, borderRadius: 1, '&:hover': { bgcolor: 'action.hover' } }}>
            <ListItemIcon sx={{ minWidth: 32 }}>
                {cfg.icon}
            </ListItemIcon>
            <ListItemText
                primary={
                    <Box display="flex" alignItems="center" gap={1} flexWrap="wrap">
                        <Typography variant="caption" color="text.secondary">{label}</Typography>
                        <Typography variant="body2" noWrap sx={{ maxWidth: 400 }}>{shortUrl}</Typography>
                    </Box>
                }
                secondary={
                    job.state === 'failed' && job.failedReason ? (
                        <Typography variant="caption" color="error.main" noWrap>
                            {job.failedReason.slice(0, 100)}
                        </Typography>
                    ) : (
                        <Typography variant="caption" color="text.secondary">
                            {job.finishedOn
                                ? `Завершено ${new Date(job.finishedOn).toLocaleTimeString()}`
                                : job.processedOn
                                    ? `Начато ${new Date(job.processedOn).toLocaleTimeString()}`
                                    : `Добавлено ${new Date(job.timestamp).toLocaleTimeString()}`}
                        </Typography>
                    )
                }
            />
            <Chip label={cfg.label} color={cfg.color} size="small" variant="outlined" sx={{ ml: 1, minWidth: 90 }} />
        </ListItem>
    );
}
