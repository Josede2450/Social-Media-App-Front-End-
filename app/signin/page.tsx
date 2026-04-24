import { Sparkles, Users, Camera, MessageCircle } from "lucide-react";

export default function SignInPage() {
  return (
    <main className="min-h-screen bg-white">
      <div className="min-h-screen flex flex-col">
        {/* 🔝 Top section */}
        <section className="mb-6 relative flex-1 overflow-hidden bg-emerald-600 px-5 pt-10 pb-16 sm:px-8 sm:pt-14 sm:pb-20">
          {/* Background glow */}
          <div className="absolute inset-0">
            <div className="absolute -top-10 -left-10 h-40 w-40 rounded-full bg-emerald-500/30 blur-3xl" />
            <div className="absolute bottom-10 right-0 h-52 w-52 rounded-full bg-emerald-400/20 blur-3xl" />
          </div>

          <div className="relative mx-auto flex min-h-[70vh] w-full max-w-md flex-col items-center justify-center">
            {/* Logo */}
            <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-white shadow-lg sm:h-24 sm:w-24">
              <Sparkles className="h-10 w-10 text-emerald-600" />
            </div>

            {/* Title */}
            <h1 className="text-center text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
              SocialHub
            </h1>

            <p className="mt-3 max-w-xs text-center text-sm text-emerald-50 sm:max-w-sm sm:text-base">
              Connect and share with friends around the world
            </p>

            {/* Feature cards */}
            <div className="mt-8 w-full space-y-4">
              <div className="flex items-center gap-4 rounded-2xl border border-white/20 bg-white/20 px-4 py-4 backdrop-blur-md shadow-sm">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white shadow">
                  <Users className="h-6 w-6 text-emerald-600" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Connect</h3>
                  <p className="text-sm text-emerald-50">Meet amazing people</p>
                </div>
              </div>

              <div className="flex items-center gap-4 rounded-2xl border border-white/20 bg-white/20 px-4 py-4 backdrop-blur-md shadow-sm">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white shadow">
                  <Camera className="h-6 w-6 text-emerald-600" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Share</h3>
                  <p className="text-sm text-emerald-50">
                    Post your best moments
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 rounded-2xl border border-white/20 bg-white/20 px-4 py-4 backdrop-blur-md shadow-sm">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white shadow">
                  <MessageCircle className="h-6 w-6 text-emerald-600" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Chat</h3>
                  <p className="text-sm text-emerald-50">
                    Real-time conversations
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 🔻 Bottom section */}
        <section className="-mt-6 rounded-t-[2rem] bg-gray-50 px-4 pt-5 pb-6 shadow-[0_-8px_30px_rgba(0,0,0,0.08)] sm:px-6">
          <div className="mx-auto w-full max-w-md">
            {/* ✅ GOOGLE LOGIN BUTTON */}
            <a
              href="http://localhost:8080/oauth2/authorization/google"
              className="mx-auto flex w-full max-w-sm items-center justify-center gap-3 rounded-2xl border border-gray-200 bg-white px-4 py-4 text-sm font-semibold text-gray-800 shadow-md transition hover:bg-gray-50 active:scale-[0.99]"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 48 48"
                className="h-5 w-5"
              >
                <path
                  fill="#FFC107"
                  d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.7 1.1 7.8 3l5.7-5.7C34.1 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.3-.4-3.5z"
                />
                <path
                  fill="#FF3D00"
                  d="M6.3 14.7l6.6 4.8C14.7 16 19 13 24 13c3 0 5.7 1.1 7.8 3l5.7-5.7C34.1 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
                />
                <path
                  fill="#4CAF50"
                  d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.3 0-9.7-3.3-11.3-8l-6.5 5C9.5 39.5 16.2 44 24 44z"
                />
                <path
                  fill="#1976D2"
                  d="M43.6 20.5H42V20H24v8h11.3c-1.1 3.1-3.3 5.5-6.1 7.1l.1-.1 6.2 5.2C35 39.8 44 33 44 24c0-1.3-.1-2.3-.4-3.5z"
                />
              </svg>

              <span>Continue with Google</span>
            </a>

            {/* Terms */}
            <p className="mt-4 text-center text-xs text-gray-500">
              By continuing, you agree to our{" "}
              <a href="#" className="text-emerald-600 hover:underline">
                Terms of Service
              </a>{" "}
              and{" "}
              <a href="#" className="text-emerald-600 hover:underline">
                Privacy Policy
              </a>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
