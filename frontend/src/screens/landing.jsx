import Spline from "@splinetool/react-spline";
import { Link } from "react-router-dom";

const features = [
  {
    title: "Anonymous Rooms",
    description:
      "No One Knows Your Real Name . Untill You Reveal It...",
    icon: "ri-incognito-line",
  },
  {
    title: "Live Conversations",
    description:
      "1.Discuss the thoughts you hide from the world...",
    icon: "ri-chat-3-line",
  },
  {
    title: "Private Friend Notes",
    description:
      "Make friends with people who think like you, Meet people like you. Stay unknown...",
    icon: "ri-user-heart-line",
  },
];

const Landing = () => {
  const token = localStorage.getItem("token");

  return (
    <main className="bg-[#07111f] text-white">
      <section className="relative isolate min-h-screen overflow-hidden">
        <div className="absolute inset-0 -z-20 bg-[radial-gradient(circle_at_top_left,_rgba(56,189,248,0.22),_transparent_30%),radial-gradient(circle_at_85%_18%,_rgba(163,230,53,0.18),_transparent_22%),linear-gradient(180deg,_#07111f_0%,_#081321_45%,_#050b14_100%)]" />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:72px_72px] [mask-image:linear-gradient(180deg,rgba(0,0,0,0.95),rgba(0,0,0,0.3),transparent)]" />
        <div className="absolute inset-x-0 top-0 -z-10 h-px bg-gradient-to-r from-transparent via-cyan-400/70 to-transparent" />

        <header className="relative z-20 mx-auto flex max-w-7xl items-center justify-between px-6 py-6 lg:px-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-cyan-300">
              no fear just
            </p>
            <h1 className="mt-1 text-xl font-semibold">BAATचित</h1>
          </div>

          <nav className="flex items-center gap-3">
            <Link
              to="/login"
              className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium transition hover:bg-white/10"
            >
              Login
            </Link>
            <Link
              to={token ? "/home" : "/register"}
              className="rounded-full bg-cyan-400 px-5 py-2 text-sm font-medium text-slate-950 shadow-lg shadow-cyan-950/30 transition hover:bg-cyan-300"
            >
              {token ? "Dashboard" : "Get Started"}
            </Link>
          </nav>
        </header>

        <div className="relative z-10 h-[calc(100vh-96px)] w-full overflow-hidden border-y border-white/10 bg-white/[0.03]">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_18%,rgba(255,255,255,0.16),transparent_28%),linear-gradient(180deg,rgba(8,145,178,0.14),transparent_55%,rgba(163,230,53,0.1))]" />
          <div className="absolute left-1/2 top-8 z-10 -translate-x-1/2 rounded-full border border-white/10 bg-slate-950/55 px-4 py-2 text-xs uppercase tracking-[0.28em] text-cyan-200 backdrop-blur">
            No one Knows who you are
          </div>

          <Spline scene="https://prod.spline.design/B2qE6e3dcyySwY8y/scene.splinecode" />
        </div>
      </section>

      <section className="relative border-t border-white/10 bg-[#050b14] px-6 py-20 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-2xl">
            <p className="inline-flex rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-1 text-xs font-semibold uppercase tracking-[0.28em] text-cyan-200">
              Talk Freely. Stay Anonymous.
            </p>

            <h2 className="mt-6 text-4xl font-semibold leading-tight tracking-tight lg:text-6xl">
              No names. No judgment. No fear.  Just real conversations with real people
            </h2>

            <p className="mt-6 max-w-xl text-base leading-8 text-slate-300 lg:text-lg">
              Ever wanted to say something… but couldn’t?
              Fear of judgment. Fear of being known.

              Here, no one knows who you are. And that’s the power.
            </p>
          </div>

          <div className="mt-12 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="rounded-[1.75rem] border border-white/10 bg-white/5 p-5"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-cyan-400 text-slate-950">
                  <i className={feature.icon} />
                </div>
                <h3 className="mt-4 text-lg font-semibold">{feature.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-300">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_0.95fr]">
            <div className="rounded-[2rem] border border-white/10 bg-[linear-gradient(135deg,rgba(6,182,212,0.14),rgba(15,23,42,0.92),rgba(163,230,53,0.14))] p-6 shadow-[0_18px_70px_rgba(0,0,0,0.24)]">
              <p className="text-sm uppercase tracking-[0.3em] text-cyan-200">
                conversations with people who understand you.
              </p>
              <p className="mt-4 max-w-2xl text-base leading-8 text-slate-200">
                In a world where everyone is judged…
                you finally get to be unknown.
                No identity. No pressure.
                Just you… and your truth.
              </p>
            </div>

            <div className="rounded-[2rem] border border-white/10 bg-slate-950/70 p-6">
              <div className="flex items-center gap-2 text-xs text-white/60">
                <span className="h-3 w-3 rounded-full bg-[#ff6b6b]" />
                <span className="h-3 w-3 rounded-full bg-[#ffd166]" />
                <span className="h-3 w-3 rounded-full bg-[#06d6a0]" />
                <span className="ml-2">baatchit.live</span>
              </div>

              <div className="mt-5 space-y-3 text-sm">
                <div className="max-w-[85%] rounded-2xl rounded-tl-sm border border-white/8 bg-white/8 px-4 py-3">
                  Team: Even we don't know who you are...
                </div>
                <div className="ml-auto max-w-[80%] rounded-2xl rounded-tr-sm bg-cyan-500 px-4 py-3 text-slate-950">
                  User_420: who am I ?
                </div>
                <div className="max-w-[88%] rounded-2xl rounded-tl-sm bg-lime-400 px-4 py-3 text-slate-950">
                  User_001: i dont know
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Landing;
