"use client";

import { FormEvent, useState } from "react";

const ENGLISH_3_4 = "VCE English Units 3 and 4";
const ENGLISH_1_2 = "VCE English Units 1 and 2";

type SubmitStatus = "idle" | "submitting" | "success" | "error";

export function BookingForm() {
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);
  const [role, setRole] = useState<"student" | "parent">("student");
  const [status, setStatus] = useState<SubmitStatus>("idle");

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);

    setStatus("submitting");
    try {
      const res = await fetch("/api/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role,
          studentFirstName: data.get("studentFirstName"),
          studentLastName: data.get("studentLastName"),
          studentEmail: data.get("studentEmail"),
          studentPhone: data.get("studentPhone"),
          parentFirstName: data.get("parentFirstName"),
          parentLastName: data.get("parentLastName"),
          parentEmail: data.get("parentEmail"),
          parentPhone: data.get("parentPhone"),
          school: data.get("school"),
          subjects: selectedSubjects,
          englishTexts: data.get("englishTexts") || undefined,
        }),
      });

      if (!res.ok) throw new Error("Request failed");

      setStatus("success");
      form.reset();
      setRole("student");
      setSelectedSubjects([]);
    } catch {
      setStatus("error");
    }
  };

  const toggleSubject = (subject: string) => {
    setSelectedSubjects((prev) =>
      prev.includes(subject) ? prev.filter((s) => s !== subject) : [...prev, subject]
    );
  };

  const reassurance = [
    "Free trial lesson",
    "No commitment, no payment required",
  ];

  const subjectOptions = [
    "VCE English Units 3 and 4",
    "VCE Methods Units 3 and 4",
    "VCE Specialist Math Units 3 and 4",
    "VCE English Units 1 and 2",
    "VCE Methods Units 1 and 2",
    "VCE Specialist Math Units 1 and 2",
  ];

  const inputClass =
    "w-full border-b border-ink/15 py-3 focus:outline-none focus:border-brand transition-colors text-sm font-light bg-transparent";
  const labelClass = "text-[10px] uppercase tracking-[0.2em] text-ink/40 font-mono block mb-1";

  return (
    <section id="book" className="py-24 lg:py-32 px-6 bg-brand/5">
      <div className="max-w-4xl mx-auto flex flex-col gap-10 lg:gap-12">
        <div className="text-center">
          <h2 className="text-4xl lg:text-5xl font-extralight leading-tight mb-8 text-balance">
            Start your journey to your dream ATAR.
          </h2>
          <p className="text-ink/60 font-light mb-10 text-lg">
            Book your free trial today — just see if it&apos;s the right fit.
          </p>
          <ul className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-4 sm:gap-8">
            {reassurance.map((r) => (
              <li key={r} className="flex items-center gap-4 text-sm font-light">
                <span className="size-6 rounded-full border border-brand flex items-center justify-center text-brand text-xs">
                  ✓
                </span>
                {r}
              </li>
            ))}
          </ul>
        </div>
        <form
          onSubmit={handleSubmit}
          className="w-full bg-paper p-6 sm:p-8 lg:p-12 border border-ink/5 shadow-sm space-y-6"
        >
          <fieldset>
            <legend className={labelClass}>Are you a student or parent? *</legend>
            <div className="grid grid-cols-2 gap-3 mt-2">
              {(["student", "parent"] as const).map((option) => (
                <label key={option} className={`relative cursor-pointer border p-4 text-center text-sm transition-colors ${role === option ? "bg-brand text-paper border-brand" : "border-ink/15 hover:border-brand"}`}>
                  <input type="radio" name="role" value={option} checked={role === option} onChange={() => setRole(option)} className="sr-only peer" />
                  <span className="block peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4">
                    {option === "student" ? "Student" : "Parent / Guardian"}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          {(["student", "parent"] as const).map((person) => (
            <fieldset key={person} className="border-t border-ink/15 pt-4">
              <legend className="pr-3 text-sm font-medium text-brand">
                {person === "student" ? "Student Details" : "Parent / Guardian Details"}
              </legend>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {([
                  ["FirstName", "First Name", "text"],
                  ["LastName", "Last Name", "text"],
                  ["Email", "Email", "email"],
                  ["Phone", "Phone Number", "tel"],
                ] as const).map(([suffix, label, type]) => {
                  const name = `${person}${suffix}`;
                  const required = person === role || (person === "student" && type === "text");
                  return (
                    <div key={name}>
                      <label htmlFor={`booking-${name}`} className={labelClass}>{label}{required ? " *" : ""}</label>
                      <input id={`booking-${name}`} name={name} type={type} required={required} className={inputClass} />
                      {person === "student" && suffix === "Email" && (
                        <p className="text-xs text-ink/60 mt-1">Please use a personal email rather than a school email.</p>
                      )}
                    </div>
                  );
                })}
              </div>
            </fieldset>
          ))}
          <div>
            <label htmlFor="booking-school" className={labelClass}>School</label>
            <input id="booking-school" type="text" name="school" required className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Subject(s)</label>
            <div className="grid grid-cols-2 gap-3 pt-2">
              {subjectOptions.map((s) => (
                <label key={s} className="flex items-center gap-3 text-sm font-light cursor-pointer">
                  <input
                    type="checkbox"
                    name="subjects"
                    value={s}
                    checked={selectedSubjects.includes(s)}
                    onChange={() => toggleSubject(s)}
                    className="accent-brand size-4"
                  />
                  {s}
                </label>
              ))}
            </div>
          </div>
          {(selectedSubjects.includes(ENGLISH_3_4) || selectedSubjects.includes(ENGLISH_1_2)) && (
            <div>
              <label className="text-sm font-light text-ink/70 block mb-2">
                What texts/framework are you studying, and if possible give the order of
                texts/frameworks studied (i.e. 1. Oedipus the King 2. Protest 3. Memory Police). If
                you don&apos;t know the order yet or know the texts yet — you can just leave this
                blank 😊
              </label>
              <textarea name="englishTexts" rows={3} className={inputClass + " resize-none"} />
            </div>
          )}
          <button
            type="submit"
            disabled={status === "submitting"}
            className="w-full bg-brand text-paper py-4 text-[11px] uppercase tracking-[0.2em] font-light hover:bg-ink transition-colors mt-4 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {status === "submitting" ? "Sending…" : "Request My Free Trial"}
          </button>
          {status === "success" && (
            <p className="text-sm font-light text-brand">
              Thanks! We&apos;ve received your request and will be in touch shortly.
            </p>
          )}
          {status === "error" && (
            <p className="text-sm font-light text-red-600">
              Something went wrong sending your request. Please try again or email us directly.
            </p>
          )}
        </form>
      </div>
    </section>
  );
}
