import { useState, useEffect } from "react";
import { Card, CardContent, Typography, TextField, Button, Box, Tabs, Tab, Checkbox, FormControlLabel } from "@mui/material";
import { useNotify } from "react-admin";
import LinkIcon from "@mui/icons-material/Link";

function AmoCrmIntegration() {
    const notify = useNotify();
    const [loading, setLoading] = useState(false);
    const [codeLoading, setCodeLoading] = useState(false);
    const [manualCode, setManualCode] = useState("");
    const [backendRedirectUri, setBackendRedirectUri] = useState<string | null>(null);
    const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

    useEffect(() => {
        const auth = JSON.parse(localStorage.getItem("auth") || "{}");
        if (auth.access_token) {
            fetch(`${apiUrl}/amocrm/auth-url`, { headers: { Authorization: `Bearer ${auth.access_token}` } })
                .then((r) => r.ok ? r.json() : null)
                .then((d) => d?.redirectUri && setBackendRedirectUri(d.redirectUri))
                .catch(() => { });
        }
    }, [apiUrl]);

    const handleConnect = async () => {
        setLoading(true);
        try {
            const auth = JSON.parse(localStorage.getItem("auth") || "{}");
            const token = auth.access_token;
            if (!token) {
                notify("Войдите в админ-панель", { type: "error" });
                return;
            }
            const res = await fetch(`${apiUrl}/amocrm/auth-url`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (!res.ok) throw new Error("Не удалось получить ссылку");
            const { url, redirectUri } = await res.json();
            setBackendRedirectUri(redirectUri || null);
            window.open(url, "_blank", "noopener,noreferrer");
            notify("Откройте вкладку и авторизуйтесь в AmoCRM", { type: "info" });
        } catch (e) {
            notify("Ошибка: " + (e as Error).message, { type: "error" });
        } finally {
            setLoading(false);
        }
    };

    const handleExchangeCode = async () => {
        if (!manualCode.trim()) {
            notify("Вставьте код авторизации", { type: "warning" });
            return;
        }
        setCodeLoading(true);
        try {
            const auth = JSON.parse(localStorage.getItem("auth") || "{}");
            const token = auth.access_token;
            if (!token) {
                notify("Войдите в админ-панель", { type: "error" });
                return;
            }
            const res = await fetch(`${apiUrl}/amocrm/exchange-code`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ code: manualCode.trim() }),
            });
            const data = await res.json();
            if (data.success) {
                notify("AmoCRM успешно подключен", { type: "success" });
                setManualCode("");
            } else {
                const errMsg = typeof data.error === "object" ? JSON.stringify(data.error) : data.error;
                notify("Ошибка: " + errMsg, { type: "error" });
            }
        } catch (e) {
            notify("Ошибка: " + (e as Error).message, { type: "error" });
        } finally {
            setCodeLoading(false);
        }
    };

    return (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2, maxWidth: 600 }}>
            <Typography variant="h6">AmoCRM</Typography>
            <Typography variant="body2" color="text.secondary">
                Подключите AmoCRM для автоматической синхронизации заказов.
            </Typography>
            <Typography variant="subtitle2" sx={{ mt: 2 }}>Redirect URI бэкенда (должен совпадать в AmoCRM):</Typography>
            {backendRedirectUri ? (
                <Typography component="code" sx={{ display: "block", p: 1, bgcolor: "grey.100", borderRadius: 1, fontSize: "0.85rem", wordBreak: "break-all" }}>
                    {backendRedirectUri || "(не задан)"}
                </Typography>
            ) : (
                <Typography variant="body2" color="text.secondary">Нажмите «Подключить» — отобразится URI.</Typography>
            )}
            <Button
                variant="contained"
                startIcon={<LinkIcon />}
                onClick={handleConnect}
                disabled={loading}
            >
                {loading ? "Загрузка…" : "Подключить через OAuth"}
            </Button>

            <Typography variant="subtitle2" sx={{ mt: 3 }}>Если OAuth не работает — вставьте код вручную:</Typography>
            <Typography variant="body2" color="text.secondary">
                В AmoCRM: Настройки → Интеграции → ваша интеграция → скопируйте «Код авторизации» из модального окна.
            </Typography>
            <TextField
                label="Код авторизации"
                value={manualCode}
                onChange={(e) => setManualCode(e.target.value)}
                placeholder="def50200..."
                fullWidth
                size="small"
            />
            <Button variant="outlined" onClick={handleExchangeCode} disabled={codeLoading || !manualCode.trim()}>
                {codeLoading ? "Обмен…" : "Обменять код на токен"}
            </Button>
        </Box>
    );
}

interface TabPanelProps {
    children?: React.ReactNode;
    index: number;
    value: number;
}

function CustomTabPanel(props: TabPanelProps) {
    const { children, value, index, ...other } = props;

    return (
        <div
            role="tabpanel"
            hidden={value !== index}
            id={`simple-tabpanel-${index}`}
            aria-labelledby={`simple-tab-${index}`}
            {...other}
        >
            {value === index && (
                <Box sx={{ p: 3 }}>
                    {children}
                </Box>
            )}
        </div>
    );
}

export const Settings = () => {
    const notify = useNotify();
    const [value, setValue] = useState(0);
    const [settings, setSettings] = useState({
        // General
        siteTitle: "TechnoHaos",
        siteDescription: "Официальный поставщик премиальной техники.",
        // Contacts
        contactEmail: "info@technohaos.by",
        contactPhone: "+375 (29) 123-45-67",
        contactAddress: "Минск, пр. Независимости, 1",
        // Socials
        instagramUrl: "https://instagram.com/technohaos",
        youtubeUrl: "https://youtube.com/@technohaos",
        tiktokUrl: "",
        // Appearance
        heroTitle: "Технологии будущего",
        heroSubtitle: "Уже доступно к заказу",
        primaryColor: "#FF5500",
        // Catalog Banner
        catalogBannerTitle: "Скидки до 30%",
        catalogBannerSubtitle: "На топовые позиции электроники и техники для дома",
        catalogBannerTag: "Зимняя распродажа",
        catalogBannerEndDate: "2026-03-01",
        catalogBannerIsVisible: "true",
        // Promotions Page Banner & Menu
        promotionsMenuIsVisible: "true",
        promotionsBannerIsVisible: "true",
        promotionsBannerTitle: "Зимняя распродажа!",
        promotionsBannerSubtitle: "Скидки до 30% на популярную технику"
    });

    const handleTabChange = (_: React.SyntheticEvent, newValue: number) => {
        setValue(newValue);
    };

    // Fetch settings from API
    useEffect(() => {
        const fetchSettings = async () => {
            const token = JSON.parse(localStorage.getItem("auth") || "{}").access_token;
            try {
                const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:4000/api";
                const response = await fetch(`${apiUrl}/settings`, {
                    headers: {
                        "Authorization": `Bearer ${token}`
                    }
                });
                if (response.ok) {
                    const data = await response.json();
                    // Merge with defaults to ensure all keys exist
                    setSettings(prev => ({ ...prev, ...data }));
                }
            } catch (error) {
                console.error("Failed to fetch settings", error);
                notify("Ошибка загрузки настроек", { type: 'warning' });
            }
        };
        fetchSettings();
    }, [notify]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSettings({ ...settings, [e.target.name]: e.target.value });
    };

    const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSettings({ ...settings, [e.target.name]: e.target.checked ? "true" : "false" });
    };

    const handleSave = async () => {
        const token = JSON.parse(localStorage.getItem("auth") || "{}").access_token;
        try {
            const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:4000/api";
            const response = await fetch(`${apiUrl}/settings`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(settings)
            });

            if (response.ok) {
                notify("Настройки сохранены", { type: 'success' });
            } else {
                throw new Error("Failed to save");
            }
        } catch (error) {
            console.error("Failed to save settings", error);
            notify("Ошибка сохранения", { type: 'error' });
        }
    };

    return (
        <Card>
            <CardContent>
                <Typography variant="h5" gutterBottom>Управление сайтом (CMS)</Typography>
                <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                    <Tabs value={value} onChange={handleTabChange} aria-label="settings tabs">
                        <Tab label="Общие" />
                        <Tab label="Контакты" />
                        <Tab label="Соцсети" />
                        <Tab label="Внешний вид" />
                        <Tab label="Баннер акций" />
                        <Tab label="Интеграции" />
                    </Tabs>
                </Box>

                {/* General Settings */}
                <CustomTabPanel value={value} index={0}>
                    <Box component="form" sx={{ display: 'flex', flexDirection: 'column', gap: 2, maxWidth: 600 }}>
                        <TextField
                            label="Заголовок сайта"
                            name="siteTitle"
                            value={settings.siteTitle}
                            onChange={handleChange}
                            fullWidth
                            helperText="Отображается во вкладке браузера"
                        />
                        <TextField
                            label="Описание (SEO)"
                            name="siteDescription"
                            value={settings.siteDescription}
                            onChange={handleChange}
                            multiline
                            rows={3}
                            fullWidth
                            helperText="Мета-описание для поисковиков"
                        />
                    </Box>
                </CustomTabPanel>

                {/* Contacts */}
                <CustomTabPanel value={value} index={1}>
                    <Box component="form" sx={{ display: 'flex', flexDirection: 'column', gap: 2, maxWidth: 600 }}>
                        <TextField
                            label="Email для связи"
                            name="contactEmail"
                            value={settings.contactEmail}
                            onChange={handleChange}
                            fullWidth
                        />
                        <TextField
                            label="Телефон"
                            name="contactPhone"
                            value={settings.contactPhone}
                            onChange={handleChange}
                            fullWidth
                        />
                        <TextField
                            label="Адрес"
                            name="contactAddress"
                            value={settings.contactAddress}
                            onChange={handleChange}
                            multiline
                            fullWidth
                        />
                    </Box>
                </CustomTabPanel>

                {/* Socials */}
                <CustomTabPanel value={value} index={2}>
                    <Box component="form" sx={{ display: 'flex', flexDirection: 'column', gap: 2, maxWidth: 600 }}>
                        <TextField
                            label="Instagram URL"
                            name="instagramUrl"
                            value={settings.instagramUrl}
                            onChange={handleChange}
                            fullWidth
                        />
                        <TextField
                            label="YouTube URL"
                            name="youtubeUrl"
                            value={settings.youtubeUrl}
                            onChange={handleChange}
                            fullWidth
                        />
                        <TextField
                            label="TikTok URL"
                            name="tiktokUrl"
                            value={settings.tiktokUrl}
                            onChange={handleChange}
                            fullWidth
                        />
                    </Box>
                </CustomTabPanel>

                {/* Appearance */}
                <CustomTabPanel value={value} index={3}>
                    <Box component="form" sx={{ display: 'flex', flexDirection: 'column', gap: 2, maxWidth: 600 }}>
                        <TextField
                            label="Заголовок на главной (Hero)"
                            name="heroTitle"
                            value={settings.heroTitle || ""}
                            onChange={handleChange}
                            fullWidth
                        />
                        <TextField
                            label="Подзаголовок"
                            name="heroSubtitle"
                            value={settings.heroSubtitle || ""}
                            onChange={handleChange}
                            fullWidth
                        />
                        <TextField
                            label="Основной цвет (HEX)"
                            name="primaryColor"
                            value={settings.primaryColor || "#FF5500"}
                            onChange={handleChange}
                            fullWidth
                            type="color"
                            sx={{ width: 100 }}
                        />
                    </Box>
                </CustomTabPanel>

                {/* Unified Sale Banner (Каталог + Акции) */}
                <CustomTabPanel value={value} index={4}>
                    <Box component="form" sx={{ display: 'flex', flexDirection: 'column', gap: 2, maxWidth: 600 }}>
                        <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
                            Общие настройки баннера (используются в каталоге и на странице Акций)
                        </Typography>
                        <TextField
                            label="Заголовок"
                            name="catalogBannerTitle"
                            value={settings.catalogBannerTitle || settings.promotionsBannerTitle || ""}
                            onChange={(e) => {
                                const v = e.target.value;
                                setSettings((s) => ({ ...s, catalogBannerTitle: v, promotionsBannerTitle: v }));
                            }}
                            fullWidth
                        />
                        <TextField
                            label="Подзаголовок"
                            name="catalogBannerSubtitle"
                            value={settings.catalogBannerSubtitle || settings.promotionsBannerSubtitle || ""}
                            onChange={(e) => {
                                const v = e.target.value;
                                setSettings((s) => ({ ...s, catalogBannerSubtitle: v, promotionsBannerSubtitle: v }));
                            }}
                            fullWidth
                        />
                        <TextField
                            label="Тег (ярлык)"
                            name="catalogBannerTag"
                            value={settings.catalogBannerTag || ""}
                            onChange={handleChange}
                            fullWidth
                            helperText="Отображается в каталоге"
                        />
                        <TextField
                            label="Дата окончания (таймер)"
                            name="catalogBannerEndDate"
                            value={settings.catalogBannerEndDate || ""}
                            onChange={handleChange}
                            fullWidth
                            type="date"
                            InputLabelProps={{ shrink: true }}
                            helperText="Таймер обратного отсчёта в каталоге"
                        />
                        <Typography variant="subtitle2" color="text.secondary" sx={{ mt: 2, mb: 1 }}>
                            Где показывать
                        </Typography>
                        <FormControlLabel
                            control={
                                <Checkbox
                                    checked={settings.catalogBannerIsVisible === "true"}
                                    onChange={handleCheckboxChange}
                                    name="catalogBannerIsVisible"
                                />
                            }
                            label="Баннер в каталоге"
                        />
                        <FormControlLabel
                            control={
                                <Checkbox
                                    checked={settings.promotionsBannerIsVisible === "true"}
                                    onChange={handleCheckboxChange}
                                    name="promotionsBannerIsVisible"
                                />
                            }
                            label="Баннер на странице «Акции и скидки»"
                        />
                        <FormControlLabel
                            control={
                                <Checkbox
                                    checked={settings.promotionsMenuIsVisible === "true"}
                                    onChange={handleCheckboxChange}
                                    name="promotionsMenuIsVisible"
                                />
                            }
                            label="Пункт меню «Акции и скидки»"
                        />
                    </Box>
                </CustomTabPanel>

                {/* Integrations */}
                <CustomTabPanel value={value} index={5}>
                    <AmoCrmIntegration />
                </CustomTabPanel>

                <Box sx={{ p: 2, display: 'flex', justifyContent: 'flex-end' }}>
                    <Button variant="contained" color="primary" onClick={handleSave} size="large">
                        Сохранить изменения
                    </Button>
                </Box>
            </CardContent>
        </Card>
    );
};
