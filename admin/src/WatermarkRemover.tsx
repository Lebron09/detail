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
import { Title, useNotify } from 'react-admin';
import ImageIcon from '@mui/icons-material/Image';
import CollectionsIcon from '@mui/icons-material/Collections';
import PhotoLibraryIcon from '@mui/icons-material/PhotoLibrary';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorIcon from '@mui/icons-material/Error';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import SyncIcon from '@mui/icons-material/Sync';
import RefreshIcon from '@mui/icons-material/Refresh';
import { ProductSelect } from './ProductSelect';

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
    data: { productId?: number; imageUrl?: string; limit?: number };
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


const stateConfig = {
    active: { label: 'В обработке', color: 'primary' as const, icon: <SyncIcon fontSize="small" sx={{ animation: 'spin 1s linear infinite', '@keyframes spin': { '0%': { transform: 'rotate(0deg)' }, '100%': { transform: 'rotate(360deg)' } } }} /> },
    waiting: { label: 'В очереди', color: 'default' as const, icon: <HourglassEmptyIcon fontSize="small" /> },
    completed: { label: 'Готово', color: 'success' as const, icon: <CheckCircleIcon fontSize="small" color="success" /> },
    failed: { label: 'Ошибка', color: 'error' as const, icon: <ErrorIcon fontSize="small" color="error" /> },
    delayed: { label: 'Отложен', color: 'warning' as const, icon: <HourglassEmptyIcon fontSize="small" /> },
};

const jobNameLabels: Record<string, string> = {
    'remove-single': '🖼️ Одна фотка',
    'remove-product': '📦 Товар',
    'remove-product-variants': '🔀 Товар + варианты',
    'remove-all': '📚 Все фото',
};

export const WatermarkRemover = () => {
    const notify = useNotify();

    const [singleProductId, setSingleProductId] = useState<number | ''>('');
    const [singleImageUrl, setSingleImageUrl] = useState('');
    const [singleLoading, setSingleLoading] = useState(false);

    const [productProductId, setProductProductId] = useState<number | ''>('');
    const [productLoading, setProductLoading] = useState(false);

    const [variantsProductId, setVariantsProductId] = useState<number | ''>('');
    const [variantsLoading, setVariantsLoading] = useState(false);

    const [allLimit, setAllLimit] = useState(500);
    const [allLoading, setAllLoading] = useState(false);
    const [allForce, setAllForce] = useState(false);
    const [catalogStats, setCatalogStats] = useState<{ total: number; processed: number; remaining: number } | null>(null);

    const [jobs, setJobs] = useState<QueueJob[]>([]);
    const [stats, setStats] = useState<QueueStats>({ active: 0, waiting: 0, completed: 0, failed: 0, delayed: 0 });
    const [isPolling, setIsPolling] = useState(false);
    const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
    const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null);

    const fetchJobs = useCallback(async () => {
        try {
            const [jobsData, statsData] = await Promise.all([
                apiCall<{ jobs: QueueJob[]; counts: QueueStats }>('/api/watermark-remover/jobs'),
                apiCall<{ total: number; processed: number; remaining: number }>('/api/watermark-remover/stats'),
            ]);
            setJobs(jobsData.jobs);
            setStats(jobsData.counts);
            setCatalogStats(statsData);
            setLastUpdated(new Date());
        } catch {
            // silently fail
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

    const handleSingle = async () => {
        if (!singleProductId || !singleImageUrl.trim()) {
            notify('Укажите товар и URL фото', { type: 'warning' });
            return;
        }
        setSingleLoading(true);
        try {
            await apiCall('/api/watermark-remover/queue', {
                method: 'POST',
                body: JSON.stringify({ type: 'single', productId: singleProductId, imageUrl: singleImageUrl.trim() }),
            });
            notify('✅ Задача добавлена в очередь', { type: 'success' });
            fetchJobs();
        } catch (err: any) {
            notify(`❌ Ошибка: ${err.message}`, { type: 'error' });
        } finally {
            setSingleLoading(false);
        }
    };

    const handleProduct = async () => {
        if (!productProductId) {
            notify('Выберите товар', { type: 'warning' });
            return;
        }
        setProductLoading(true);
        try {
            await apiCall('/api/watermark-remover/queue', {
                method: 'POST',
                body: JSON.stringify({ type: 'product', productId: productProductId }),
            });
            notify('✅ Задача добавлена в очередь', { type: 'success' });
            fetchJobs();
        } catch (err: any) {
            notify(`❌ Ошибка: ${err.message}`, { type: 'error' });
        } finally {
            setProductLoading(false);
        }
    };

    const handleVariants = async () => {
        if (!variantsProductId) {
            notify('Выберите товар', { type: 'warning' });
            return;
        }
        setVariantsLoading(true);
        try {
            await apiCall('/api/watermark-remover/queue', {
                method: 'POST',
                body: JSON.stringify({ type: 'product-variants', productId: variantsProductId }),
            });
            notify('✅ Задача добавлена в очередь', { type: 'success' });
            fetchJobs();
        } catch (err: any) {
            notify(`❌ Ошибка: ${err.message}`, { type: 'error' });
        } finally {
            setVariantsLoading(false);
        }
    };

    const handleAll = async () => {
        setAllLoading(true);
        try {
            await apiCall('/api/watermark-remover/queue', {
                method: 'POST',
                body: JSON.stringify({ type: 'all', limit: allLimit, force: allForce }),
            });
            notify(`✅ Задача добавлена: до ${allLimit} товаров`, { type: 'success' });
            fetchJobs();
        } catch (err: any) {
            notify(`❌ Ошибка: ${err.message}`, { type: 'error' });
        } finally {
            setAllLoading(false);
        }
    };

    const activeJobs = jobs.filter(j => j.state === 'active');
    const waitingJobs = jobs.filter(j => j.state === 'waiting' || j.state === 'delayed');
    const doneJobs = jobs.filter(j => j.state === 'completed' || j.state === 'failed');

    return (
        <Box p={3}>
            <Title title="Удаление вотермарок" />

            <Box display="flex" alignItems="center" justifyContent="space-between" mb={3}>
                <Box>
                    <Typography variant="h5" fontWeight={700}>🖼️ Удаление вотермарок</Typography>
                    <Typography variant="body2" color="text.secondary">
                        Wavespeed AI — удаление текста и логотипов с сохранением текстуры. Задачи выполняются через очередь.
                    </Typography>
                </Box>
                <Box display="flex" alignItems="center" gap={1}>
                    {lastUpdated && (
                        <Typography variant="caption" color="text.secondary">
                            Обновлено: {lastUpdated.toLocaleTimeString()}
                        </Typography>
                    )}
                    <Tooltip title={isPolling ? 'Остановить авто-обновление' : 'Включить авто-обновление'}>
                        <IconButton onClick={isPolling ? stopPolling : startPolling} color={isPolling ? 'primary' : 'default'} size="small">
                            <RefreshIcon sx={isPolling ? { animation: 'spin 2s linear infinite', '@keyframes spin': { '0%': { transform: 'rotate(0deg)' }, '100%': { transform: 'rotate(360deg)' } } } : {}} />
                        </IconButton>
                    </Tooltip>
                </Box>
            </Box>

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

            <Box display="grid" gridTemplateColumns={{ xs: '1fr', md: '1fr 1fr' }} gap={3} mb={3}>
                <Card variant="outlined" sx={{ borderRadius: 3 }}>
                    <CardContent>
                        <Box display="flex" alignItems="center" gap={1} mb={2}>
                            <ImageIcon color="primary" />
                            <Typography variant="h6" fontWeight={600}>Одна фотка</Typography>
                        </Box>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                            Удалить вотермарку с одной конкретной фотографии.
                        </Typography>

                        <ProductSelect value={singleProductId} onChange={setSingleProductId} sx={{ mb: 2 }} />

                        <TextField fullWidth label="URL фотографии" placeholder="https://..."
                            value={singleImageUrl} onChange={e => setSingleImageUrl(e.target.value)} size="small" sx={{ mb: 1 }}
                            InputProps={{ startAdornment: <ImageIcon sx={{ mr: 1, color: 'text.secondary', fontSize: 18 }} /> }} />
                        {singleProductId && (
                            <Button size="small" sx={{ mb: 2 }} onClick={async () => {
                                try {
                                    const data = await apiCall<{ image?: string }>(`/api/products/${singleProductId}`);
                                    if (data?.image) setSingleImageUrl(data.image);
                                } catch { /* ignore */ }
                            }}>
                                Использовать главное фото товара
                            </Button>
                        )}

                        <Button fullWidth variant="contained" color="primary" size="large"
                            startIcon={singleLoading ? <CircularProgress size={18} color="inherit" /> : <PlayArrowIcon />}
                            onClick={handleSingle} disabled={singleLoading || !singleProductId || !singleImageUrl.trim()}
                            sx={{ borderRadius: 2, fontWeight: 600 }}>
                            {singleLoading ? 'Запуск...' : 'Запустить'}
                        </Button>
                    </CardContent>
                </Card>

                <Card variant="outlined" sx={{ borderRadius: 3 }}>
                    <CardContent>
                        <Box display="flex" alignItems="center" gap={1} mb={2}>
                            <CollectionsIcon color="secondary" />
                            <Typography variant="h6" fontWeight={600}>Товар и его фото</Typography>
                        </Box>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                            Обработать все фотографии одного товара (главное + галерея).
                        </Typography>

                        <ProductSelect value={productProductId} onChange={setProductProductId} sx={{ mb: 2 }} />

                        <Button fullWidth variant="contained" color="secondary" size="large"
                            startIcon={productLoading ? <CircularProgress size={18} color="inherit" /> : <PlayArrowIcon />}
                            onClick={handleProduct} disabled={productLoading || !productProductId}
                            sx={{ borderRadius: 2, fontWeight: 600 }}>
                            {productLoading ? 'Запуск...' : 'Запустить'}
                        </Button>
                    </CardContent>
                </Card>

                <Card variant="outlined" sx={{ borderRadius: 3 }}>
                    <CardContent>
                        <Box display="flex" alignItems="center" gap={1} mb={2}>
                            <PhotoLibraryIcon color="info" />
                            <Typography variant="h6" fontWeight={600}>Товар + варианты</Typography>
                        </Box>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                            Обработать фотографии товара и всех его вариантов (цвет, память и т.д.).
                        </Typography>

                        <ProductSelect value={variantsProductId} onChange={setVariantsProductId} sx={{ mb: 2 }} />

                        <Button fullWidth variant="contained" color="info" size="large"
                            startIcon={variantsLoading ? <CircularProgress size={18} color="inherit" /> : <PlayArrowIcon />}
                            onClick={handleVariants} disabled={variantsLoading || !variantsProductId}
                            sx={{ borderRadius: 2, fontWeight: 600 }}>
                            {variantsLoading ? 'Запуск...' : 'Запустить'}
                        </Button>
                    </CardContent>
                </Card>

                <Card variant="outlined" sx={{ borderRadius: 3 }}>
                    <CardContent>
                        <Box display="flex" alignItems="center" gap={1} mb={2}>
                            <PhotoLibraryIcon color="warning" />
                            <Typography variant="h6" fontWeight={600}>Все фото каталога</Typography>
                        </Box>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                            Обработать все фотографии всех товаров (по одному представителю группы).
                        </Typography>

                        {catalogStats && (
                            <Box sx={{ mb: 2, p: 1.5, borderRadius: 2, bgcolor: 'action.hover' }}>
                                <Typography variant="body2">
                                    <strong>Обработано:</strong> {catalogStats.processed} из {catalogStats.total} товаров
                                    {catalogStats.remaining > 0 && (
                                        <span style={{ color: 'var(--mui-palette-text-secondary)' }}>
                                            {' '}(осталось {catalogStats.remaining})
                                        </span>
                                    )}
                                </Typography>
                            </Box>
                        )}

                        <TextField fullWidth label="Лимит товаров" type="number" value={allLimit}
                            onChange={e => setAllLimit(Math.max(1, Math.min(20000, Number(e.target.value))))}
                            size="small" sx={{ mb: 1 }} helperText="По умолчанию только необработанные. Макс. 20000."
                            inputProps={{ min: 1, max: 20000 }} />

                        <FormControlLabel
                            control={<Checkbox checked={allForce} onChange={e => setAllForce(e.target.checked)} size="small" />}
                            label="Принудительно обработать все (включая уже обработанные)"
                            sx={{ mb: 2, display: 'block' }}
                        />

                        <Alert severity="warning" sx={{ mb: 2, borderRadius: 2 }}>
                            Внимание: это может занять много времени и потреблять API-кредиты.
                        </Alert>

                        <Button fullWidth variant="contained" color="warning" size="large"
                            startIcon={allLoading ? <CircularProgress size={18} color="inherit" /> : <PlayArrowIcon />}
                            onClick={handleAll} disabled={allLoading}
                            sx={{ borderRadius: 2, fontWeight: 600 }}>
                            {allLoading ? 'Запуск...' : `Запустить (до ${allLimit} тов.)`}
                        </Button>
                    </CardContent>
                </Card>
            </Box>

            <Card variant="outlined" sx={{ borderRadius: 3 }}>
                <CardContent>
                    <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
                        <Box display="flex" alignItems="center" gap={1}>
                            <Typography variant="h6" fontWeight={600}>📋 Очередь в реальном времени</Typography>
                            {isPolling && <Chip label="LIVE" size="small" color="success" sx={{ fontWeight: 700, fontSize: 10 }} />}
                        </Box>
                        <Typography variant="caption" color="text.secondary">Последние 50 задач</Typography>
                    </Box>

                    {activeJobs.length > 0 && (
                        <>
                            <Typography variant="subtitle2" color="primary" fontWeight={600} mb={1}>
                                ⚙️ В обработке ({activeJobs.length})
                            </Typography>
                            <List dense disablePadding sx={{ mb: 2 }}>
                                {activeJobs.map(job => (
                                    <WatermarkJobRow key={job.id} job={job} />
                                ))}
                            </List>
                        </>
                    )}

                    {waitingJobs.length > 0 && (
                        <>
                            <Typography variant="subtitle2" color="warning.main" fontWeight={600} mb={1}>
                                ⏳ Ожидает ({waitingJobs.length})
                            </Typography>
                            <List dense disablePadding sx={{ mb: 2 }}>
                                {waitingJobs.slice(0, 5).map(job => (
                                    <WatermarkJobRow key={job.id} job={job} />
                                ))}
                                {waitingJobs.length > 5 && (
                                    <Typography variant="caption" color="text.secondary" sx={{ pl: 5 }}>
                                        ...и ещё {waitingJobs.length - 5} задач
                                    </Typography>
                                )}
                            </List>
                        </>
                    )}

                    {doneJobs.length > 0 && (
                        <>
                            {(activeJobs.length > 0 || waitingJobs.length > 0) && <Divider sx={{ mb: 2 }} />}
                            <Typography variant="subtitle2" color="text.secondary" fontWeight={600} mb={1}>
                                ✅ Выполненные / ❌ Ошибки
                            </Typography>
                            <List dense disablePadding>
                                {doneJobs.slice(0, 20).map(job => (
                                    <WatermarkJobRow key={job.id} job={job} />
                                ))}
                            </List>
                        </>
                    )}

                    {jobs.length === 0 && (
                        <Box textAlign="center" py={4} color="text.secondary">
                            <Typography>Очередь пуста. Запустите задачу чтобы увидеть прогресс.</Typography>
                        </Box>
                    )}
                </CardContent>
            </Card>
        </Box>
    );
};

function WatermarkJobRow({ job }: { job: QueueJob }) {
    const cfg = stateConfig[job.state] || stateConfig.waiting;
    const label = jobNameLabels[job.name] || job.name;
    const detail = job.data.productId ? `#${job.data.productId}` : job.data.limit ? `лимит ${job.data.limit}` : '—';

    return (
        <ListItem sx={{ py: 0.5, px: 1, borderRadius: 1, '&:hover': { bgcolor: 'action.hover' } }}>
            <ListItemIcon sx={{ minWidth: 32 }}>
                {cfg.icon}
            </ListItemIcon>
            <ListItemText
                primary={
                    <Box display="flex" alignItems="center" gap={1} flexWrap="wrap">
                        <Typography variant="caption" color="text.secondary">{label}</Typography>
                        <Typography variant="body2">{detail}</Typography>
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
