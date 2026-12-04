import { AgeGroup } from './auth.models';

/** Conta e privacidade. */
export interface AccountDto {
  name: string; email: string; createdAt: string;
  hasPassword: boolean; hasGoogle: boolean;
  termsVersion: string | null; termsAcceptedAt: string | null; currentTermsVersion: string;
  consentRequired: boolean;
  ageGroup: AgeGroup | null; guardianConsent: boolean;
  attemptCount: number; isDemo: boolean;
}
/** Exclusão da conta: o usuário digita EXCLUIR e, se tiver senha, a confirma. */
export interface DeleteAccountDto { confirmation: string; password: string | null; }
