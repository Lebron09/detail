import { Box, Card, Typography } from "@mui/material";
import { useGetList, Loading } from "react-admin";
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import InventoryIcon from '@mui/icons-material/Inventory';
import GroupIcon from '@mui/icons-material/Group';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import {
    Table, TableBody, TableCell, TableHead, TableRow, Chip
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { getStatusLabel } from './utils/orderStatus';

// Стили виджетов
const WidgetCard = ({ title, value, icon, color, isLoading }: any) => (
    <Card sx={{
        height: '100%', display: 'flex', alignItems: 'center', p: 2, position: 'relative', overflow: 'hidden',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        border: '1px solid transparent',
        '&:hover': {
            transform: 'translateY(-6px)',
            boxShadow: `0 12px 28px -10px ${color}90`,
            borderColor: `${color}40`,
            '& .card-icon-bg': {
                transform: 'scale(4) rotate(-15deg)',
                opacity: 0.15
            }
        }
    }}>
        <Box
            className="card-icon-bg"
            sx={{
                position: 'absolute', right: -20, top: -20, opacity: 0.05,
                transform: 'scale(3)', color: color,
                transition: 'all 0.5s ease'
            }}
        >
            {icon}
        </Box>
        <Box sx={{
            p: 2, borderRadius: '12px', bgcolor: `${color}20`, color: color, mr: 2
        }}>
            {icon}
        </Box>
        <Box>
            <Typography variant="body2" color="textSecondary" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1 }}>
                {title}
            </Typography>
            <Typography variant="h4" sx={{ fontWeight: 800 }}>
                {isLoading ? '...' : value}
            </Typography>
        </Box>
    </Card>
);

export const Dashboard = () => {
    const navigate = useNavigate();
    const { data: orders, isLoading: loadingOrders } = useGetList('orders', {
        pagination: { page: 1, perPage: 100 },
        sort: { field: 'createdAt', order: 'DESC' }
    });
    const { total: totalProducts, isLoading: loadingProducts } = useGetList('products', {
        pagination: { page: 1, perPage: 1 }
    });
    const { total: totalUsers, isLoading: loadingUsers } = useGetList('users', {
        pagination: { page: 1, perPage: 1 }
    });

    const revenue = orders ? orders.reduce((acc, order) => acc + (order.total || 0), 0) : 0;
    const totalOrders = orders ? orders.length : 0;

    // Группировка заказов по датам для графика
    const chartData = orders ? orders.reduce((acc: any[], order) => {
        const date = new Date(order.createdAt).toLocaleDateString();
        const existing = acc.find(item => item.date === date);
        if (existing) {
            existing.value += (order.total || 0);
        } else {
            acc.push({ date, value: order.total || 0 });
        }
        return acc;
    }, []).reverse().slice(-14) : []; // Последние 14 дней

    return (
        <Box mt={3} mb={5}>
            <Box display="grid" gridTemplateColumns={{ xs: '1fr', sm: '1fr 1fr', md: 'repeat(4, 1fr)' }} gap={3} mb={4}>
                <Box>
                    <WidgetCard
                        title="Выручка"
                        value={`${revenue.toLocaleString('ru-RU')} BYN`}
                        icon={<AttachMoneyIcon fontSize="large" />}
                        color="#10b981"
                        isLoading={loadingOrders}
                    />
                </Box>
                <Box>
                    <WidgetCard
                        title="Заказы"
                        value={totalOrders}
                        icon={<ShoppingCartIcon fontSize="large" />}
                        color="#3b82f6"
                        isLoading={loadingOrders}
                    />
                </Box>
                <Box>
                    <WidgetCard
                        title="Услуги в базе"
                        value={totalProducts}
                        icon={<InventoryIcon fontSize="large" />}
                        color="#FF5500"
                        isLoading={loadingProducts}
                    />
                </Box>
                <Box>
                    <WidgetCard
                        title="Клиенты"
                        value={totalUsers}
                        icon={<GroupIcon fontSize="large" />}
                        color="#8b5cf6"
                        isLoading={loadingUsers}
                    />
                </Box>
            </Box>

            <Box display="grid" gridTemplateColumns={{ xs: '1fr', lg: '2fr 1fr' }} gap={3}>
                <Card sx={{ p: 3, pt: 2, height: 400, display: 'flex', flexDirection: 'column' }}>
                    <Typography variant="h6" gutterBottom sx={{ mb: 3 }}>
                        Динамика продаж услуг (выручка по дням)
                    </Typography>
                    {loadingOrders ? <Loading /> : (
                        <ResponsiveContainer width="100%" height={300} minHeight={300}>
                            <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#FF5500" stopOpacity={0.8} />
                                        <stop offset="95%" stopColor="#FF5500" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                                <XAxis dataKey="date" stroke="#a1a1aa" tickFormatter={(str) => str.slice(0, 5)} />
                                <YAxis stroke="#a1a1aa" tickFormatter={(val) => `${val} Br`} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#18181b', borderColor: '#3f3f46', borderRadius: 8 }}
                                    itemStyle={{ color: '#FF5500', fontWeight: 'bold' }}
                                    formatter={(val: any) => [`${Number(val).toLocaleString('ru-RU')} BYN`, 'Выручка']}
                                />
                                <Area type="monotone" dataKey="value" stroke="#FF5500" strokeWidth={3} fillOpacity={1} fill="url(#colorValue)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    )}
                </Card>

                <Card sx={{ p: 0, height: 400, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                    <Box p={3} pb={1} borderBottom="1px solid" borderColor="divider">
                        <Typography variant="h6">
                            Последние заказы
                        </Typography>
                    </Box>
                    <Box sx={{ overflowY: 'auto', flex: 1 }}>
                        {loadingOrders ? <Loading /> : (
                            <Table size="small">
                                <TableHead>
                                    <TableRow>
                                        <TableCell>Заказ</TableCell>
                                        <TableCell>Сумма</TableCell>
                                        <TableCell align="right">Статус</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {orders?.slice(0, 7).map((order: any) => (
                                        <TableRow
                                            key={order.id}
                                            hover
                                            onClick={() => navigate(`/orders/${order.id}`)}
                                            sx={{ cursor: 'pointer', '&:last-child td': { border: 0 } }}
                                        >
                                            <TableCell>
                                                <Typography variant="body2" color="primary" fontWeight="bold">
                                                    #{String(order.id).slice(0, 8)}
                                                </Typography>
                                                <Typography variant="caption" color="textSecondary">
                                                    {new Date(order.createdAt).toLocaleDateString()}
                                                </Typography>
                                            </TableCell>
                                            <TableCell>
                                                <Typography variant="body2" fontWeight="bold">
                                                    {order.total?.toLocaleString('ru-RU')} BYN
                                                </Typography>
                                            </TableCell>
                                            <TableCell align="right">
                                                <Chip
                                                    label={getStatusLabel(order.status)}
                                                    size="small"
                                                    color={order.status === 'NEW' ? 'warning' : 'default'}
                                                    sx={{ height: 20, fontSize: '0.7rem', fontWeight: 'bold' }}
                                                />
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        )}
                    </Box>
                </Card>
            </Box>
        </Box>
    );
};
