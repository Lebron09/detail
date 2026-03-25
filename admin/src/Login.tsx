import { useState } from 'react';
import { useLogin, useNotify, Notification } from 'react-admin';
import { Box, Card, Typography, TextField, Button } from '@mui/material';

export const CustomLogin = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const login = useLogin();
    const notify = useNotify();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        login({ username: email, password }).catch(() =>
            notify('Неверный логин или пароль', { type: 'error' })
        );
    };

    return (
        <Box
            sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: '100vh',
                backgroundColor: '#09090b',
                position: 'relative',
                overflow: 'hidden',
                '&::before': {
                    content: '""',
                    position: 'absolute',
                    top: '-20%',
                    left: '-10%',
                    width: '60vw',
                    height: '60vw',
                    borderRadius: '50%',
                    background: 'radial-gradient(circle, rgba(255,85,0,0.15) 0%, rgba(0,0,0,0) 70%)',
                    zIndex: 0,
                },
                '&::after': {
                    content: '""',
                    position: 'absolute',
                    bottom: '-20%',
                    right: '-10%',
                    width: '50vw',
                    height: '50vw',
                    borderRadius: '50%',
                    background: 'radial-gradient(circle, rgba(0,191,255,0.1) 0%, rgba(0,0,0,0) 70%)',
                    zIndex: 0,
                }
            }}
        >
            <Card
                sx={{
                    minWidth: 400,
                    padding: 5,
                    position: 'relative',
                    zIndex: 1,
                    backgroundColor: 'rgba(24, 24, 27, 0.65)',
                    backdropFilter: 'blur(24px)',
                    WebkitBackdropFilter: 'blur(24px)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.8)',
                    borderRadius: 4,
                }}
            >
                <Box display="flex" flexDirection="column" alignItems="center" mb={4}>
                    <Typography
                        variant="h3"
                        fontWeight={900}
                        sx={{
                            background: 'linear-gradient(90deg, #FF5500 0%, #ff884d 100%)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                            letterSpacing: '-1px'
                        }}
                    >
                        ТехноХаос
                    </Typography>
                    <Typography variant="body2" color="rgba(255,255,255,0.5)" mt={1} fontWeight={500} letterSpacing={2} sx={{ textTransform: 'uppercase' }}>
                        Панель Администратора
                    </Typography>
                </Box>

                <form onSubmit={handleSubmit}>
                    <Box display="flex" flexDirection="column" gap={3}>
                        <TextField
                            label="Email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            fullWidth
                            variant="outlined"
                            autoComplete="username"
                            sx={{
                                '& .MuiOutlinedInput-root': {
                                    backgroundColor: 'rgba(0,0,0,0.3)',
                                    borderRadius: 2,
                                    '& fieldset': { borderColor: 'rgba(255,255,255,0.1)' },
                                    '&:hover fieldset': { borderColor: 'rgba(255,255,255,0.2)' },
                                    '&.Mui-focused fieldset': { borderColor: '#FF5500' },
                                }
                            }}
                        />
                        <TextField
                            label="Пароль"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            fullWidth
                            variant="outlined"
                            autoComplete="current-password"
                            sx={{
                                '& .MuiOutlinedInput-root': {
                                    backgroundColor: 'rgba(0,0,0,0.3)',
                                    borderRadius: 2,
                                    '& fieldset': { borderColor: 'rgba(255,255,255,0.1)' },
                                    '&:hover fieldset': { borderColor: 'rgba(255,255,255,0.2)' },
                                    '&.Mui-focused fieldset': { borderColor: '#FF5500' },
                                }
                            }}
                        />
                        <Button
                            type="submit"
                            variant="contained"
                            fullWidth
                            size="large"
                            sx={{
                                mt: 2,
                                py: 1.5,
                                fontSize: '1.1rem',
                                borderRadius: 2,
                                textTransform: 'none',
                                background: 'linear-gradient(90deg, #FF5500 0%, #cc4400 100%)',
                                boxShadow: '0 4px 14px 0 rgba(255, 85, 0, 0.39)',
                                '&:hover': {
                                    background: 'linear-gradient(90deg, #ff661a 0%, #e64d00 100%)',
                                    boxShadow: '0 6px 20px rgba(255, 85, 0, 0.5)',
                                }
                            }}
                        >
                            Войти в систему
                        </Button>
                    </Box>
                </form>
            </Card>
            <Notification />
        </Box>
    );
};
