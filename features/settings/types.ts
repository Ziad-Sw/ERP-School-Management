/** اللغات: the languages the account can show the interface in. */
export type ProfileLanguage = {
  code: 'ar' | 'en';
  label: string;
  active: boolean;
};

export type AdminProfile = {
  fullName: string;
  username: string;
  nationalId: string;
  email: string;
  birthDate: string;
  phone: string;
  address: string;
  country: string;
  role: string;
  avatarUrl: string;
  languages: ProfileLanguage[];
};

/** The fields the profile form submits. The password never travels with them. */
export type UpdateProfileInput = {
  fullName: string;
  username: string;
  nationalId: string;
  email: string;
  birthDate: string;
  phone: string;
  address: string;
  country: string;
};
