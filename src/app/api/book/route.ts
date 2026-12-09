import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";

const TO_EMAIL = "welcome@km-education.com";

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function POST(req: NextRequest) {
  const gmailUser = process.env.GMAIL_USER;
  const gmailAppPassword = process.env.GMAIL_APP_PASSWORD;
  if (!gmailUser || !gmailAppPassword) {
    console.error("GMAIL_USER / GMAIL_APP_PASSWORD is not configured");
    return NextResponse.json({ error: "Booking is temporarily unavailable." }, { status: 500 });
  }

  let body: Record<string, unknown>;
  try {
    const parsed = await req.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("Invalid body");
    body = parsed;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const field = (key: string) => typeof body[key] === "string" ? (body[key] as string).trim() : "";
  const role = field("role");
  const studentFirstName = field("studentFirstName");
  const studentLastName = field("studentLastName");
  const studentEmail = field("studentEmail");
  const studentPhone = field("studentPhone");
  const parentFirstName = field("parentFirstName");
  const parentLastName = field("parentLastName");
  const parentEmail = field("parentEmail");
  const parentPhone = field("parentPhone");
  const school = field("school");
  const englishTexts = field("englishTexts");
  const studentName = `${studentFirstName} ${studentLastName}`;
  const email = role === "parent" ? parentEmail : studentEmail;
  const validEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

  if (
    !["student", "parent"].includes(role) || !studentFirstName || !studentLastName || !school ||
    (role === "student" && (!studentEmail || !studentPhone)) ||
    (role === "parent" && (!parentFirstName || !parentLastName || !parentEmail || !parentPhone)) ||
    (studentEmail && !validEmail(studentEmail)) || (parentEmail && !validEmail(parentEmail))
  ) {
    return NextResponse.json({ error: "Missing or invalid required fields." }, { status: 400 });
  }

  const subjectList = Array.isArray(body.subjects) ? body.subjects.filter((item): item is string => typeof item === "string") : [];
  const display = (value: string) => escapeHtml(value || "Not provided");
  const html = `
    <h2>New Free Trial Request</h2>
    <p><strong>Submitted by:</strong> ${role === "parent" ? "Parent / Guardian" : "Student"}</p>
    <h3>Student Details</h3>
    <p><strong>First Name:</strong> ${display(studentFirstName)}</p>
    <p><strong>Last Name:</strong> ${display(studentLastName)}</p>
    <p><strong>Email:</strong> ${display(studentEmail)}</p>
    <p><strong>Phone:</strong> ${display(studentPhone)}</p>
    <p><strong>School:</strong> ${display(school)}</p>
    <h3>Parent / Guardian Details</h3>
    <p><strong>First Name:</strong> ${display(parentFirstName)}</p>
    <p><strong>Last Name:</strong> ${display(parentLastName)}</p>
    <p><strong>Email:</strong> ${display(parentEmail)}</p>
    <p><strong>Phone:</strong> ${display(parentPhone)}</p>
    <h3>Program Details</h3>
    <p><strong>Subject(s):</strong> ${subjectList.length ? escapeHtml(subjectList.join(", ")) : "—"}</p>
    ${englishTexts ? `<p><strong>VCE English texts/framework:</strong> ${escapeHtml(englishTexts).replace(/\n/g, "<br>")}</p>` : ""}
  `;

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: gmailUser,
      pass: gmailAppPassword,
    },
  });

  try {
    await transporter.sendMail({
      from: `KM Education <${gmailUser}>`,
      to: TO_EMAIL,
      replyTo: email,
      subject: `New Free Trial Request — ${studentName}`,
      html,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Booking submission failed:", err);
    return NextResponse.json({ error: "Failed to send booking request." }, { status: 500 });
  }
}
