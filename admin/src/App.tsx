import { Admin, Resource, CustomRoutes } from "react-admin";
import { Route } from "react-router-dom";
import polyglotI18nProvider from 'ra-i18n-polyglot';
import russianMessages from 'ra-language-russian';
import { dataProvider } from "./dataProvider";
import { authProvider } from "./authProvider";
import { UserList } from "./users.tsx";
import { ProductList, ProductEdit, ProductCreate } from "./products.tsx";
import { OrderList } from "./orders.tsx";
import { Dashboard } from "./Dashboard";
import { darkTheme, lightTheme } from "./theme";
import { MyLayout } from "./Layout";
import { Settings } from "./Settings";
import { Parser } from "./Parser";
import { WatermarkRemover } from "./WatermarkRemover";
import { PromoList, PromoEdit, PromoCreate } from "./promos";
import { CategoryList, CategoryCreate, CategoryEdit } from "./categories";
import { CustomLogin } from "./Login";
import { AddonGroupList, AddonGroupCreate, AddonGroupEdit } from "./addons";
import { WarrantyGroupList, WarrantyGroupCreate, WarrantyGroupEdit } from "./warranties";
import { CategoryFilters } from "./CategoryFilters";

import GroupIcon from '@mui/icons-material/Group';
import InventoryIcon from '@mui/icons-material/Inventory';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import CategoryIcon from '@mui/icons-material/Category';
import CampaignIcon from '@mui/icons-material/Campaign';
import AddBoxIcon from '@mui/icons-material/AddBox';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';

const messages = {
  ...russianMessages,
  resources: {
    ...(russianMessages as { resources?: Record<string, unknown> }).resources,
    products: {
      fields: { brand: 'Бренд' },
    },
  },
};
const i18nProvider = polyglotI18nProvider(() => messages, 'ru');

const App = () => (
  <Admin
    layout={MyLayout}
    theme={lightTheme}
    darkTheme={darkTheme}
    defaultTheme="dark"
    dataProvider={dataProvider}
    authProvider={authProvider}
    i18nProvider={i18nProvider}
    dashboard={Dashboard}
    loginPage={CustomLogin}
  >
    <Resource name="users" list={UserList} icon={GroupIcon} options={{ label: "Пользователи" }} />
    <Resource name="products" list={ProductList} edit={ProductEdit} create={ProductCreate} icon={InventoryIcon} options={{ label: "Услуги" }} />
    <Resource name="orders" list={OrderList} icon={ShoppingCartIcon} options={{ label: "Заказы" }} />
    <Resource name="categories" list={CategoryList} edit={CategoryEdit} create={CategoryCreate} icon={CategoryIcon} options={{ label: "Категории" }} />

    <Resource name="promos" list={PromoList} edit={PromoEdit} create={PromoCreate} icon={CampaignIcon} options={{ label: "Акции / Баннеры" }} />
    <Resource name="addons" list={AddonGroupList} edit={AddonGroupEdit} create={AddonGroupCreate} icon={AddBoxIcon} options={{ label: "Доп. услуги" }} />
    <Resource name="warranties" list={WarrantyGroupList} edit={WarrantyGroupEdit} create={WarrantyGroupCreate} icon={VerifiedUserIcon} options={{ label: "Гарантийные пакеты" }} />
    <CustomRoutes>
      <Route path="/settings" element={<Settings />} />
      <Route path="/parser" element={<Parser />} />
      <Route path="/watermark-remover" element={<WatermarkRemover />} />
      <Route path="/category-filters" element={<CategoryFilters />} />
    </CustomRoutes>
  </Admin>
);

export default App;
