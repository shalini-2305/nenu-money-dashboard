export function TransactionsPage() {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-slate-900">
          Transactions
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          No transactions loaded yet. Backend integration will be added next.
        </p>
      </div>

      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
        Transactions table will appear here once connected to the backend API.
      </div>
    </section>
  );
}
