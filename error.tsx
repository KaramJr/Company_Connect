export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      {/* Brand panel */}
      <div className="relative hidden overflow-hidden bg-primary lg:block">
        <div className="absolute inset-0 bg-gradient-to-br from-primary to-[#3730A3]" />
        <div className="relative z-10 flex h-full flex-col justify-between p-12 text-primary-foreground">
          <span className="text-lg font-semibold tracking-tight">Company Connect</span>
          <div className="max-w-sm">
            <p className="font-serif text-3xl leading-tight">
              Your company&apos;s story, worth opening.
            </p>
            <p className="mt-3 text-sm text-primary-foreground/70">
              The interactive magazine that replaces the newsletter nobody reads.
            </p>
          </div>
          <span className="text-xs text-primary-foreground/60">© Company Connect</span>
        </div>
      </div>

      {/* Auth surface */}
      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm">{children}</div>
      </div>
    </div>
  );
}
