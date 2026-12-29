export type StudentGender = 'male' | 'female';

/** Flat shape used by the add/edit form. */
export interface StudentFormValues {
  fullName: string;
  birthDate: string;
  gender: StudentGender;
  email: string;
  nationalId: string;
  studentCode: string;
  religion: string;
  address: string;
  educationLevel: string;
  nationality: string;
  fatherName: string;
  fatherEmail: string;
  fatherNationalId: string;
  fatherPhone: string;
  fatherNationality: string;
  motherName: string;
  motherEmail: string;
  motherNationalId: string;
  motherPhone: string;
  motherNationality: string;
  motherAddress: string;
  chronicIllness: string;
  height: string;
  weight: string;
  bloodType: string;
  allergy: string;
  dailyMedication: string;
  doctorName: string;
  doctorPhone: string;
  hospital: string;
}

export interface GuardianInfo {
  name: string;
  email: string;
  nationalId: string;
  phone: string;
  nationality: string;
  address?: string;
}

export interface HealthInfo {
  chronicIllness: string;
  height: string;
  weight: string;
  bloodType: string;
  allergy: string;
  dailyMedication: string;
  doctorName: string;
  doctorPhone: string;
  hospital: string;
}

/** Payload sent to the API. */
export interface CreateStudentPayload {
  name: string;
  birthDate: string;
  gender: StudentGender;
  email: string;
  nationalId: string;
  studentCode: string;
  religion: string;
  address: string;
  educationLevel: string;
  nationality: string;
  guardian: {
    father: GuardianInfo;
    mother: GuardianInfo;
  };
  health: HealthInfo;
}

export interface Student {
  id: string;
  name: string;
  gender: StudentGender;
  studentCode: string;
  email: string;
  nationalId: string;
  educationLevel: string;
}

export interface ApiEnvelope<T> {
  data: T;
}
