import { useState } from "react";

type Props = {
    onLogin: (password: string) => Promise<string | null>;
};

export default function LoginForm({ onLogin }: Props) {
    const [password, setPassword] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e: React.SubmitEvent) {
        e.preventDefault();
        setLoading(true);
        setError(null);

        const err = await onLogin(password);

        if (err) {
            setError(err);
        }

        setLoading(false);
    }

    return (
        // <div className="app-container container py-4">
        <div className="app-container container py-4 min-h-screen flex flex-col" style={{
            maxWidth: "1200px"
        }}>
            <header className="pb-3 mb-4 border-bottom d-flex justify-content-between align-items-center">
                <h1 className="display-5 fw-bold">HACKERS HUB</h1>
            </header>

            <main>
                <div className="container py-5 fade-in">
                    <div className="row justify-content-center">
                        <div className="col-md-6 col-lg-4">
                            <div className="card">
                                <div className="card-body">
                                    <h2 className="big-logo text-center mb-4">
                                        <span>L</span>OGIN <span>T</span>O <span>A</span>CCESS
                                    </h2>

                                    {error && (
                                        <div className="err-box">
                                             {error}
                                        </div>
                                    )}

                                    <form onSubmit={handleSubmit}>
                                        <div className="field-group">
                                            <label>Password</label>
                                            <input
                                                type="password"
                                                name="password"
                                                autoComplete="current-password"
                                                value={password}
                                                onChange={(e) =>
                                                    setPassword(e.target.value)
                                                }
                                                required
                                            />
                                        </div>


                                        <button
                                            type="submit"
                                            className="btn btn-primary w-100"
                                            disabled={loading}
                                        >
                                            {loading ? "Logging in..." : "Login"}
                                        </button>
                                    </form>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}