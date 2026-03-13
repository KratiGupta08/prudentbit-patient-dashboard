import Image from "next/image";
import { useState } from "react";
import type { Patient } from "@/types/patient";

type Props = {
  patient: Patient;
};

const FALLBACK_AVATAR =
  "https://ui-avatars.com/api/?name=Patient&background=0D8ABC&color=fff";

export function PatientCard({ patient }: Props) {
  const contact = patient.contact?.[0];
  const [useFallback, setUseFallback] = useState(!patient.photo_url);

  const showNextImage = !!patient.photo_url && !useFallback;

  return (
    <article className="flex flex-col rounded-xl border border-slate-200 bg-white/90 p-4 shadow-xl transition-transform transition-shadow hover:-translate-y-1 hover:scale-[1.02] hover:shadow-2xl">
      <div className="flex items-center gap-4">
        <div className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-full bg-gradient-to-br from-sky-100 to-indigo-100">
          {showNextImage ? (
            <Image
              src={patient.photo_url as string}
              alt={patient.patient_name}
              fill
              sizes="64px"
              className="object-cover"
              onError={() => setUseFallback(true)}
            />
          ) : (
            <img
              src={FALLBACK_AVATAR}
              alt="Patient avatar"
              className="h-full w-full object-cover"
            />
          )}
        </div>
        <div className="flex min-w-0 flex-1 flex-col">
          <h3 className="truncate text-base font-semibold text-slate-900">
            {patient.patient_name}
          </h3>
          <p className="mt-0.5 text-sm text-slate-500">
            Age {patient.age} •{" "}
            <span className="inline-flex items-center rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
              {patient.medical_issue}
            </span>
          </p>
        </div>
      </div>

      <dl className="mt-4 grid grid-cols-1 gap-1 text-xs text-slate-500">
        <div className="truncate">
          <dt className="inline font-medium text-slate-700">Address: </dt>
          <dd className="inline">
            {contact?.address ?? <span className="italic">Not provided</span>}
          </dd>
        </div>
        <div className="truncate">
          <dt className="inline font-medium text-slate-700">Phone: </dt>
          <dd className="inline">
            {contact?.number ?? <span className="italic">Not provided</span>}
          </dd>
        </div>
        <div className="truncate">
          <dt className="inline font-medium text-slate-700">Email: </dt>
          <dd className="inline">
            {contact?.email ?? <span className="italic">Not provided</span>}
          </dd>
        </div>
      </dl>
    </article>
  );
}

