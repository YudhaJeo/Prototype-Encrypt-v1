'use client';
import AppMenuitem from "./AppMenuitem";
import { MenuProvider } from "./context/menucontext";

const AppMenu = () => {
  let model = [];

  model = [
    {
      items: [
        { label: "Dashboard Utama", icon: "pi pi-fw pi-chart-bar", to: "/dashboard" },
        { label: "Users", icon: "pi pi-fw pi-user", to: "/users" },
        { label: "Relation", icon: "pi pi-fw pi-list-check", to: "/relation" },
        {
          label: "App Label",
          icon: "pi pi-fw pi-folder-open",
          items: [
            { label: "Label", icon: "pi pi-fw pi-money-bill", to: "/label/page_dir" }
          ],
        },
      ],
    },
  ];

  return (
    <MenuProvider>
      <ul className="layout-menu">
        {model.map((item, i) =>
          !item.seperator ? (
            <AppMenuitem item={item} root={true} index={i} key={i} />
          ) : (
            <li className="menu-separator" key={`separator-${i}`}></li>
          )
        )}
      </ul>
    </MenuProvider>
  );
};

export default AppMenu;