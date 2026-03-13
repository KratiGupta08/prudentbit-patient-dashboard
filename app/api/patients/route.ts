import { NextRequest, NextResponse } from "next/server";
import path from "path";
import { promises as fs } from "fs";
import type { Patient } from "@/types/patient";

type PatientsResponse = {
  data: Patient[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

async function readPatients(): Promise<Patient[]> {
  const dataPath = path.join(process.cwd(), "data", "MOCK_DATA.json");

  const file = await fs.readFile(dataPath, "utf8");
  const parsed = JSON.parse(file) as Patient[];

  return parsed;
}

export async function GET(req: NextRequest): Promise<NextResponse<PatientsResponse | { error: string }>> {
  try {
    const { searchParams } = new URL(req.url);

    const page = Number(searchParams.get("page") ?? "1");
    const limit = Number(searchParams.get("limit") ?? "12");
    const search = (searchParams.get("search") ?? "").toLowerCase();
    const medicalIssue = (searchParams.get("medical_issue") ?? "").toLowerCase();
    const sortBy = searchParams.get("sortBy") ?? "";
    const sortOrder = (searchParams.get("sortOrder") ?? "asc").toLowerCase() === "desc" ? "desc" : "asc";

    const allPatients = await readPatients();

    let filtered = allPatients;

    if (search) {
      filtered = filtered.filter((p) =>
        p.patient_name.toLowerCase().includes(search),
      );
    }

    if (medicalIssue) {
      filtered = filtered.filter(
        (p) => p.medical_issue?.toLowerCase() === medicalIssue,
      );
    }

    if (sortBy === "age" || sortBy === "patient_name") {
      filtered = [...filtered].sort((a, b) => {
        const dir = sortOrder === "asc" ? 1 : -1;

        if (sortBy === "age") {
          return (a.age - b.age) * dir;
        }

        return a.patient_name.localeCompare(b.patient_name) * dir;
      });
    }

    const total = filtered.length;
    const safeLimit = limit > 0 ? limit : 12;
    const totalPages = Math.max(1, Math.ceil(total / safeLimit));
    const safePage = Math.min(Math.max(page, 1), totalPages);

    const start = (safePage - 1) * safeLimit;
    const end = start + safeLimit;

    const paginated = filtered.slice(start, end);

    const body: PatientsResponse = {
      data: paginated,
      total,
      page: safePage,
      limit: safeLimit,
      totalPages,
    };

    return NextResponse.json(body, { status: 200 });
  } catch (error) {
    console.error("Error reading patients:", error);

    return NextResponse.json(
      { error: "Failed to load patients" },
      { status: 500 },
    );
  }
}

