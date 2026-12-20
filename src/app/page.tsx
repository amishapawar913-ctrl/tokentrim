import WorkloadForm from "../components/WorkloadForm";


export default function Home() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-3xl font-bold">TokenTrim</h1>
      <p className="mt-2 text-neutral-500">
        See what your LLM API bill could be, in one minute. No login needed.
      </p>
      <div className="mt-8">
        <WorkloadForm />
      </div>
    </main>
  );
}