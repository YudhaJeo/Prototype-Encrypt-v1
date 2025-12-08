import Link from "next/link";
import { classNames } from "primereact/utils";
import React, {
    forwardRef,
    useContext,
    useImperativeHandle,
    useRef,
    useEffect,
    useState,
} from "react";
import Cookies from "js-cookie";
import { Avatar } from "primereact/avatar";
import { LayoutContext } from "./context/layoutcontext";

const AppTopbar = forwardRef((props, ref) => {
    const { layoutState, onMenuToggle, showProfileSidebar } =
        useContext(LayoutContext);

    const menubuttonRef = useRef(null);
    const topbarmenuRef = useRef(null);
    const topbarmenubuttonRef = useRef(null);

    useImperativeHandle(ref, () => ({
        menubutton: menubuttonRef.current,
        topbarmenu: topbarmenuRef.current,
        topbarmenubutton: topbarmenubuttonRef.current,
    }));

    const [name, setUsername] = useState("");
    const [role, setRole] = useState("");

    useEffect(() => {
        const nameCookie = Cookies.get("name");
        const roleCookie = Cookies.get("role_name");

        setUsername(nameCookie || "Username");
        setRole(roleCookie || "User Role");
    }, []);

    const firstLetter = name ? name.charAt(0).toUpperCase() : "?";

    return (
        <div className="layout-topbar">
            <Link href="/dashboard" className="layout-topbar-logo">
                <img src="/layout/app-logo.png" alt="logo" />
                <span>Prototype App</span>
            </Link>

            <button
                ref={menubuttonRef}
                type="button"
                className="p-link layout-menu-button layout-topbar-button"
                onClick={onMenuToggle}
            >
                <i className="pi pi-bars" />
            </button>

            <button
                ref={topbarmenubuttonRef}
                type="button"
                className="p-link layout-topbar-menu-button layout-topbar-button"
                onClick={showProfileSidebar}
            >
                <i className="pi pi-ellipsis-v" />
            </button>

            <div
                ref={topbarmenuRef}
                className={classNames(
                    "layout-topbar-menu flex items-center gap-3",
                    {
                        "layout-topbar-menu-mobile-active":
                            layoutState.profileSidebarVisible,
                    }
                )}
            >
                <div className="flex flex-wrap gap-3 items-center">
                    <div className="text-right">
                        <div>
                            <span className="text-base md:text-lg font-semibold">
                                {name}
                            </span>
                        </div>

                        <div>
                            <span className="text-sm text-gray-400">
                                {role}
                            </span>
                        </div>
                    </div>

                    <Link href="/profile">
                        <Avatar
                            label={firstLetter}
                            size="large"
                            shape="circle"
                        />
                    </Link>
                </div>
            </div>
        </div>
    );
});

AppTopbar.displayName = "AppTopbar";

export default AppTopbar;