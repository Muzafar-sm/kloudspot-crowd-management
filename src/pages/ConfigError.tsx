export default function ConfigError({ message }: { message: string }) {
  return (
    <div className="grid min-h-screen place-items-center px-6 text-center">
      <div className="max-w-md">
        <h1 className="text-lg font-semibold text-ink-900">Application is not configured</h1>
        <p className="mt-2 text-sm text-ink-600">{message}</p>
        <p className="mt-2 text-sm text-ink-500">
          Set the variables listed in <code>.env.example</code> for this environment and rebuild.
        </p>
      </div>
    </div>
  )
}
