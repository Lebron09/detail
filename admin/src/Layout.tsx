import { Layout, AppBar, Menu, MenuItemLink, useResourceDefinitions } from 'react-admin';
import { Box } from '@mui/material';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import ImageIcon from '@mui/icons-material/Image';
import SettingsIcon from '@mui/icons-material/Settings';
import TuneIcon from '@mui/icons-material/Tune';
import { Divider } from '@mui/material';

const MyAppBar = (props: any) => (
    <AppBar
        {...props}
        sx={{
            "& .RaAppBar-toolbar": {
                paddingRight: '24px',
            }
        }}
    >
        <Box flex="1" />
    </AppBar>
);

const MyMenu = () => {
    const resources = useResourceDefinitions();

    return (
        <Menu>
            <Menu.DashboardItem />
            {Object.keys(resources).map(name => (
                <Menu.ResourceItem key={name} name={name} />
            ))}
            <Divider sx={{ my: 1 }} />
            <MenuItemLink
                to="/parser"
                primaryText="Парсер"
                leftIcon={<SmartToyIcon />}
            />
            <MenuItemLink
                to="/watermark-remover"
                primaryText="Удаление вотермарок"
                leftIcon={<ImageIcon />}
            />
            <MenuItemLink
                to="/category-filters"
                primaryText="Фильтры категорий"
                leftIcon={<TuneIcon />}
            />
            <MenuItemLink
                to="/settings"
                primaryText="Настройки детейлинг-сайта"
                leftIcon={<SettingsIcon />}
            />
        </Menu>
    );
};

export const MyLayout = (props: any) => (
    <Layout {...props} appBar={MyAppBar} menu={MyMenu} />
);
