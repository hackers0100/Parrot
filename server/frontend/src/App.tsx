import { Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import MainLayout from "./layouts/Main";
import { Dashboard, Home } from "./pages/routes";
import NotFound from "./pages/404";
import AuthProvider, { PrivateRoutes } from "./components/AuthProvider";
import { Callback } from "./components/AuthProvider";

function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Suspense fallback={<MainLayout />}>
                    <Routes>
                        <Route element={<MainLayout />}>
                            <Route path="/" element={<Home />} />
                            <Route element={<PrivateRoutes />}>
                                <Route path="/dashboard/">
                                    <Route path="" element={<Dashboard />} />
                                    <Route path="*" element={<Dashboard />} />
                                </Route>
                            </Route>
                            <Route path="/login/callback" element={<Callback />} />
                            <Route path="*" element={<NotFound />} />
                        </Route>
                    </Routes>
                </Suspense>
            </BrowserRouter>
        </AuthProvider>
    )

}
export default App
