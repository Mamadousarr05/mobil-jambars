export interface Ambassadeur {
  id?: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  email: string;
  username: string;
  department: string;
  userId: string;
  status: string;
  profileId: string;
  profileName: string;
  lastInstallation5GDate?: string | Date | null;
}

export interface AmbassadeurCreateRequest {
  firstName: string;
  lastName: string;
  phoneNumber: string;
  email: string;
  username: string;
  department: string;
  userId: string;
  status: string;
  profileId: string;
  profileName: string;
}