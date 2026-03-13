export type Contact = {
  address: string | null;
  number: string | null;
  email: string | null;
};

export type Patient = {
  patient_id: number;
  patient_name: string;
  age: number;
  photo_url: string | null;
  contact: Contact[];
  medical_issue: string;
};

