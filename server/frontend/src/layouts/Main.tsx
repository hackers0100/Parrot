import { Outlet } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Link, useNavigate } from "react-router";
import { useAuthStore } from "@/hooks/useStore";

export default function MainLayout({ Navbar }: { Navbar?: React.ReactNode }) {
    return (
        <div className="app-container container py-4 min-h-screen flex flex-col" style={{
            maxWidth: "1200px"
        }}>
            {Navbar ? Navbar : <DefaultNavbar />}
            <main>
                <Outlet />
            </main>
            <footer className="bottom-0 mt-auto ml-auto bg-(--surface) rounded-3 p-4 r-0 max-w-fit align-self-right">
                Powered by <a href="https://oreznet.co.in" target="_blank">
                    oreZneT
                </a>
            </footer>
        </div>
    );
}



function DefaultNavbar() {
    const auth = useAuth();
    const user = useAuthStore((state) => state.user);
    const navigate = useNavigate()

    return (
        <header className="pb-3 mb-4 border-bottom d-flex justify-content-between align-items-center">
            <h1
                className="display-5 fw-bold"
                onClick={() => navigate("/")}
                style={{
                    cursor: "pointer"
                }}
            >Parrot</h1>

            <div className="flex gap-4 mr-2">
                {auth?.logged ? <>
                    <Link to="/dashboard" className="text-white flex items-center">
                        {user && <img
                            src={user?.avatar ? `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png
`: `https://cdn.discordapp.com/embed/avatars/${Number((BigInt(user.id) >> 22n) % 6n)}.png`}
                            className="h-10 w-10 mx-2 rounded-full"
                        />}
                        <button className="btn btn-success no-underline">Dashboard</button>
                    </Link>
                    <button className="btn btn-danger" onClick={auth.logout}>
                        Logout
                    </button>
                </> :
                    <a href="/api/v1/auth/login">
                        <button className="btn btn-danger">
                            Login
                        </button>
                    </a>
                }
            </div>

        </header>

    );
}